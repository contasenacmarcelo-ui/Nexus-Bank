# Nexus Bank - Backend Flask
# Configuração para Produção no Render.com

import os
from datetime import datetime
from flask import Flask, render_template, request, redirect, url_for, flash, jsonify, session
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_login import LoginManager, UserMixin, login_user, login_required, logout_user, current_user
from werkzeug.security import generate_password_hash, check_password_hash

# ============================================
# CONFIGURAÇÃO DO FLASK
# ============================================

app = Flask(__name__,
    template_folder='frontend',
    static_folder='frontend',
    static_url_path='')

# Segurança - Variáveis de Ambiente
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', os.urandom(24).hex())

# Banco de Dados - SQLite para desenvolvimento, PostgreSQL para produção
db_path = os.path.join(os.path.dirname(__file__), 'backend', 'nexusbank.db')
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get(
    'DATABASE_URL', 
    f'sqlite:///{db_path}'
)
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'nexus-bank-secret-key-2024')

# Configurações de Segurança
app.config['SESSION_COOKIE_SECURE'] = True
app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'

# Inicialização das Extensões
db = SQLAlchemy(app)
bcrypt = Bcrypt(app)
login_manager = LoginManager(app)
login_manager.login_view = 'login'
login_manager.login_message_category = 'info'

# ============================================
# MODELOS DO BANCO DE DADOS
# ============================================

class Usuario(db.Model, UserMixin):
    """Modelo de Usuário do Sistema"""
    __tablename__ = 'usuarios'
    
    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(100), nullable=False)
    cpf = db.Column(db.String(14), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    telefone = db.Column(db.String(20), nullable=False)
    senha_hash = db.Column(db.String(256), nullable=False)
    data_cadastro = db.Column(db.DateTime, default=datetime.utcnow)
    is_admin = db.Column(db.Boolean, default=False)
    is_active = db.Column(db.Boolean, default=True)
    
    # Relacionamentos
    conta = db.relationship('Conta', backref='usuario', uselist=False, lazy=True)
    
    def set_senha(self, senha):
        """Criptografa a senha com bcrypt (12 rounds)"""
        self.senha_hash = bcrypt.generate_password_hash(senha, rounds=12).decode('utf-8')
    
    def verificar_senha(self, senha):
        """Verifica se a senha está correta"""
        return bcrypt.check_password_hash(self.senha_hash, senha)
    
    def __repr__(self):
        return f'<Usuario {self.nome}>'


class Conta(db.Model):
    """Modelo de Conta Bancária"""
    __tablename__ = 'contas'
    
    id = db.Column(db.Integer, primary_key=True)
    usuario_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'), nullable=False)
    numero_conta = db.Column(db.String(10), unique=True, nullable=False)
    saldo = db.Column(db.Float, default=0.00)
    limite_cartao = db.Column(db.Float, default=10000.00)
    data_criacao = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relacionamentos
    cartoes = db.relationship('Cartao', backref='conta', lazy=True)
    transacoes = db.relationship('Transacao', backref='conta', lazy=True)
    investimentos = db.relationship('Investimento', backref='conta', lazy=True)
    
    def __repr__(self):
        return f'<Conta {self.numero_conta}>'


class Cartao(db.Model):
    """Modelo de Cartão de Crédito"""
    __tablename__ = 'cartoes'
    
    id = db.Column(db.Integer, primary_key=True)
    conta_id = db.Column(db.Integer, db.ForeignKey('contas.id'), nullable=False)
    numero = db.Column(db.String(16), unique=True, nullable=False)
    cvv = db.Column(db.String(4), nullable=False)
    validade = db.Column(db.String(7), nullable=False)
    nome_titular = db.Column(db.String(100), nullable=False)
    limite_total = db.Column(db.Float, default=10000.00)
    limite_usado = db.Column(db.Float, default=0.00)
    is_bloqueado = db.Column(db.Boolean, default=False)
    tipo = db.Column(db.String(20), default='Gold')
    
    @property
    def limite_disponivel(self):
        return self.limite_total - self.limite_usado
    
    def __repr__(self):
        return f'<Cartao {self.numero[-4:]}>'


class Transacao(db.Model):
    """Modelo de Transação"""
    __tablename__ = 'transacoes'
    
    id = db.Column(db.Integer, primary_key=True)
    conta_id = db.Column(db.Integer, db.ForeignKey('contas.id'), nullable=False)
    tipo = db.Column(db.String(20), nullable=False)  # pix, ted, deposito, saque, compra, investimento
    valor = db.Column(db.Float, nullable=False)
    descricao = db.Column(db.String(200))
    destinatario = db.Column(db.String(100))
    chave_pix = db.Column(db.String(100))
    status = db.Column(db.String(20), default='concluida')  # pendente, concluida, cancelada
    data = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<Transacao {self.tipo} - R$ {self.valor}>'


class Investimento(db.Model):
    """Modelo de Investimento"""
    __tablename__ = 'investimentos'
    
    id = db.Column(db.Integer, primary_key=True)
    conta_id = db.Column(db.Integer, db.ForeignKey('contas.id'), nullable=False)
    tipo = db.Column(db.String(20), nullable=False)  # cdb, acoes, tesouro, fundo
    valor = db.Column(db.Float, nullable=False)
    rentabilidade = db.Column(db.Float)  # % do CDI ou taxa
    data_aplicacao = db.Column(db.DateTime, default=datetime.utcnow)
    data_vencimento = db.Column(db.DateTime)
    
    def __repr__(self):
        return f'<Investimento {self.tipo} - R$ {self.valor}>'


class ConfiguracaoSistema(db.Model):
    """Modelo de Configurações do Sistema (Admin)"""
    __tablename__ = 'configuracoes'
    
    id = db.Column(db.Integer, primary_key=True)
    taxa_emprestimo = db.Column(db.Float, default=2.49)
    taxa_consignado = db.Column(db.Float, default=1.29)
    taxa_investimento = db.Column(db.Float, default=110.0)  # % do CDI
    taxa_financiamento = db.Column(db.Float, default=1.79)
    limite_pix_transacao = db.Column(db.Float, default=10000.00)
    limite_pix_diario = db.Column(db.Float, default=50000.00)
    limite_ted = db.Column(db.Float, default=100000.00)
    limite_saque = db.Column(db.Float, default=5000.00)
    modo_manutencao = db.Column(db.Boolean, default=False)
    
    @classmethod
    def get_config(cls):
        config = cls.query.first()
        if not config:
            config = cls()
            db.session.add(config)
            db.session.commit()
        return config


# ============================================
# USER LOADER (Flask-Login)
# ============================================

@login_manager.user_loader
def load_user(user_id):
    return Usuario.query.get(int(user_id))


# ============================================
# ROTAS - PÁGINAS PÚBLICAS
# ============================================

@app.route('/')
def index():
    """Página inicial"""
    return render_template('index.html')


@app.route('/vantagens')
def vantagens():
    """Página de vantagens"""
    return render_template('vantagens.html')


@app.route('/seguranca')
def seguranca():
    """Página de segurança"""
    return render_template('seguranca.html')


@app.route('/ajuda')
def ajuda():
    """Página de ajuda"""
    return render_template('ajuda.html')


# ============================================
# ROTAS - AUTENTICAÇÃO
# ============================================

@app.route('/login', methods=['GET', 'POST'])
def login():
    """Rota de Login"""
    # Verificar modo manutenção
    config = ConfiguracaoSistema.get_config()
    if config.modo_manutencao and not (current_user.is_authenticated and current_user.is_admin):
        flash('Sistema em modo de manutenção. Tente novamente mais tarde.', 'warning')
        return render_template('login.html')
    
    if current_user.is_authenticated:
        return redirect(url_for('dashboard'))
    
    if request.method == 'POST':
        cpf = request.form.get('cpf', '').strip()
        senha = request.form.get('password', '')
        
        # Validar campos
        if not cpf or not senha:
            flash('Preencha todos os campos.', 'danger')
            return render_template('login.html')
        
        # Buscar usuário
        usuario = Usuario.query.filter_by(cpf=cpf).first()
        
        if usuario and usuario.verificar_senha(senha):
            if not usuario.is_active:
                flash('Conta inativada. Entre em contato com o suporte.', 'danger')
                return render_template('login.html')
            
            login_user(usuario)
            flash('Login realizado com sucesso!', 'success')
            
            # Redirecionar para admin ou dashboard
            if usuario.is_admin:
                return redirect(url_for('admin_dashboard'))
            return redirect(url_for('dashboard'))
        else:
            flash('CPF ou senha incorretos.', 'danger')
    
    return render_template('login.html')


@app.route('/cadastro', methods=['GET', 'POST'])
def cadastro():
    """Rota de Cadastro de Novo Usuário"""
    if current_user.is_authenticated:
        return redirect(url_for('dashboard'))
    
    if request.method == 'POST':
        nome = request.form.get('nome', '').strip()
        cpf = request.form.get('cpf', '').strip()
        email = request.form.get('email', '').strip()
        telefone = request.form.get('telefone', '').strip()
        senha = request.form.get('senha', '')
        confirmar_senha = request.form.get('confirmarSenha', '')
        termos = request.form.get('termos')
        
        # Validações
        erros = []
        
        if not all([nome, cpf, email, telefone, senha, confirmar_senha]):
            erros.append('Preencha todos os campos.')
        
        if len(senha) < 8:
            erros.append('A senha deve ter pelo menos 8 caracteres.')
        
        if not any(c.isdigit() for c in senha):
            erros.append('A senha deve conter pelo menos um número.')
        
        if not any(c in '!@#$%^&*()_+-=[]{}|;:,.<>?' for c in senha):
            erros.append('A senha deve conter pelo menos um símbolo.')
        
        if senha != confirmar_senha:
            erros.append('As senhas não conferem.')
        
        if not termos:
            erros.append('Você deve aceitar os Termos de Uso.')
        
        # Validar CPF único
        if Usuario.query.filter_by(cpf=cpf).first():
            erros.append('CPF já cadastrado.')
        
        # Validar Email único
        if Usuario.query.filter_by(email=email).first():
            erros.append('E-mail já cadastrado.')
        
        if erros:
            for erro in erros:
                flash(erro, 'danger')
            return render_template('cadastro.html')
        
        # Criar usuário com senha criptografada
        try:
            novo_usuario = Usuario(
                nome=nome,
                cpf=cpf,
                email=email,
                telefone=telefone
            )
            novo_usuario.set_senha(senha)
            db.session.add(novo_usuario)
            db.session.flush()  # Obter o ID do usuário
            
            # Criar conta automaticamente com saldo R$ 0,00
            numero_conta = str(1000 + novo_usuario.id).zfill(6)
            nova_conta = Conta(
                usuario_id=novo_usuario.id,
                numero_conta=numero_conta,
                saldo=0.00
            )
            db.session.add(nova_conta)
            db.session.flush()
            
            # Criar cartão automaticamente
            numero_cartao = f'4521{str(novo_usuario.id).zfill(12)}'
            novo_cartao = Cartao(
                conta_id=nova_conta.id,
                numero=numero_cartao,
                cvv='123',
                validade='12/28',
                nome_titular=nome.upper()
            )
            db.session.add(novo_cartao)
            
            db.session.commit()
            
            flash('Conta criada com sucesso! Faça login para continuar.', 'success')
            return redirect(url_for('login'))
            
        except Exception as e:
            db.session.rollback()
            flash(f'Erro ao criar conta: {str(e)}', 'danger')
            return render_template('cadastro.html')
    
    return render_template('cadastro.html')


@app.route('/logout')
@login_required
def logout():
    """Rota de Logout"""
    logout_user()
    flash('Logout realizado com sucesso!', 'info')
    return redirect(url_for('login'))


# ============================================
# ROTAS - DASHBOARD USUÁRIO
# ============================================

@app.route('/dashboard')
@login_required
def dashboard():
    """Dashboard do Usuário"""
    conta = Conta.query.filter_by(usuario_id=current_user.id).first()
    
    if not conta:
        flash('Conta não encontrada.', 'danger')
        return redirect(url_for('login'))
    
    # Buscar transações recentes
    transacoes = Transacao.query.filter_by(conta_id=conta.id).order_by(
        Transacao.data.desc()
    ).limit(5).all()
    
    # Buscar cartão
    cartao = Cartao.query.filter_by(conta_id=conta.id).first()
    
    return render_template('dashboard.html',
                         saldo=conta.saldo,
                         nome=current_user.nome,
                         transacoes=transacoes,
                         cartao=cartao)


@app.route('/transacoes')
@login_required
def transacoes():
    """Lista de Transações"""
    conta = Conta.query.filter_by(usuario_id=current_user.id).first()
    transacoes = Transacao.query.filter_by(conta_id=conta.id).order_by(
        Transacao.data.desc()
    ).all()
    
    return render_template('dashboard.html', transacoes=transacoes)


# ============================================
# ROTAS - CARTÕES
# ============================================

@app.route('/cartoes')
@login_required
def cartoes():
    """Página de Cartões"""
    conta = Conta.query.filter_by(usuario_id=current_user.id).first()
    cartao = Cartao.query.filter_by(conta_id=conta.id).first()
    
    return render_template('cartoes.html', cartao=cartao)


@app.route('/bloquear-cartao', methods=['POST'])
@login_required
def bloquear_cartao():
    """Bloquear/Desbloquear Cartão"""
    conta = Conta.query.filter_by(usuario_id=current_user.id).first()
    cartao = Cartao.query.filter_by(conta_id=conta.id).first()
    
    if cartao:
        cartao.is_bloqueado = not cartao.is_bloqueado
        db.session.commit()
        
        status = 'bloqueado' if cartao.is_bloqueado else 'desbloqueado'
        flash(f'Cartão {status} com sucesso!', 'success')
    
    return redirect(url_for('cartoes'))


# ============================================
# ROTAS - INVESTIMENTOS
# ============================================

@app.route('/investimentos')
@login_required
def investimentos():
    """Página de Investimentos"""
    conta = Conta.query.filter_by(usuario_id=current_user.id).first()
    investimentos = Investimento.query.filter_by(conta_id=conta.id).all()
    
    # Calcular patrimônio total
    patrimonio = sum(inv.valor for inv in investimentos)
    
    return render_template('investimentos.html',
                         investimentos=investimentos,
                         patrimonio=patrimonio)


@app.route('/simular-investimento', methods=['POST'])
@login_required
def simular_investimento():
    """Simulador de Investimento"""
    valor = float(request.form.get('valorInvestido', 0).replace(',', '.'))
    meses = int(request.form.get('tempoInvestido', 12))
    
    # Taxa CDI anual (110% = 0.11)
    taxa_cdi_ano = 0.11
    taxa_mensal = (1 + taxa_cdi_ano) ** (1/12) - 1
    
    # Juros compostos: VF = VP * (1 + i)^n
    valor_final = valor * (1 + taxa_mensal) ** meses
    rendimento = valor_final - valor
    
    return jsonify({
        'valor_final': f'R$ {valor_final:,.2f}'.replace(',', '.'),
        'rendimento': f'R$ {rendimento:,.2f}'.replace(',', '.')
    })


@app.route('/investir', methods=['POST'])
@login_required
def investir():
    """Aplicar em Investimento"""
    conta = Conta.query.filter_by(usuario_id=current_user.id).first()
    
    tipo = request.form.get('tipo')
    valor = float(request.form.get('valor', 0).replace(',', '.'))
    
    # Verificar saldo
    if conta.saldo < valor:
        flash('Saldo insuficiente para este investimento.', 'danger')
        return redirect(url_for('investimentos'))
    
    # Criar investimento
    investimento = Investimento(
        conta_id=conta.id,
        tipo=tipo,
        valor=valor,
        rentabilidade=110.0
    )
    
    # Debitar do saldo
    conta.saldo -= valor
    
    db.session.add(investimento)
    db.session.commit()
    
    flash(f'Investimento de R$ {valor:,.2f} realizado com sucesso!', 'success')
    return redirect(url_for('investimentos'))


# ============================================
# ROTAS - SERVIÇOS (Empréstimos)
# ============================================

@app.route('/servicos')
@login_required
def servicos():
    """Página de Serviços"""
    return render_template('servicos.html')


@app.route('/simular-emprestimo', methods=['POST'])
@login_required
def simular_emprestimo():
    """Simulador de Empréstimo"""
    valor = float(request.form.get('valorServico', 0).replace(',', '.'))
    parcelas = int(request.form.get('parcelasServico', 12))
    
    # Taxa 2.49% ao mês
    taxa = 0.0249
    valor_parcela = (valor * (1 + taxa) ** parcelas) / parcelas
    total = valor_parcela * parcelas
    
    return jsonify({
        'valor_parcela': f'R$ {valor_parcela:,.2f}'.replace(',', '.'),
        'total': f'R$ {total:,.2f}'.replace(',', '.')
    })


# ============================================
# ROTAS - PERFIL
# ============================================

@app.route('/perfil')
@login_required
def perfil():
    """Página de Perfil"""
    conta = Conta.query.filter_by(usuario_id=current_user.id).first()
    
    return render_template('perfil.html',
                         usuario=current_user,
                         conta=conta)


@app.route('/editar-perfil', methods=['POST'])
@login_required
def editar_perfil():
    """Editar Dados do Perfil"""
    current_user.nome = request.form.get('nome', current_user.nome)
    current_user.email = request.form.get('email', current_user.email)
    current_user.telefone = request.form.get('telefone', current_user.telefone)
    
    db.session.commit()
    flash('Dados atualizados com sucesso!', 'success')
    return redirect(url_for('perfil'))


# ============================================
# ROTAS - ADMIN
# ============================================

@app.route('/admin/dashboard')
@login_required
def admin_dashboard():
    """Dashboard Admin"""
    if not current_user.is_admin:
        flash('Acesso restrito.', 'danger')
        return redirect(url_for('dashboard'))
    
    # Estatísticas
    total_usuarios = Usuario.query.count()
    contas_ativas = Conta.query.count()
    transacoes_hoje = Transacao.query.filter(
        db.func.date(Transacao.data) == datetime.utcnow().date()
    ).count()
    
    # Transações recentes
    transacoes = Transacao.query.order_by(Transacao.data.desc()).limit(10).all()
    
    return render_template('admin-dashboard.html',
                         total_usuarios=total_usuarios,
                         contas_ativas=contas_ativas,
                         transacoes_hoje=transacoes_hoje,
                         transacoes=transacoes)


@app.route('/admin/usuarios')
@login_required
def admin_usuarios():
    """Gerenciar Usuários"""
    if not current_user.is_admin:
        flash('Acesso restrito.', 'danger')
        return redirect(url_for('dashboard'))
    
    usuarios = Usuario.query.all()
    return render_template('admin-usuarios.html', usuarios=usuarios)


@app.route('/admin/bloquear-usuario/<int:user_id>')
@login_required
def admin_bloquear_usuario(user_id):
    """Bloquear/Desbloquear Usuário"""
    if not current_user.is_admin:
        flash('Acesso restrito.', 'danger')
        return redirect(url_for('dashboard'))
    
    usuario = Usuario.query.get(user_id)
    if usuario:
        usuario.is_active = not usuario.is_active
        db.session.commit()
        
        status = 'bloqueado' if not usuario.is_active else 'desbloqueado'
        flash(f'Usuário {status} com sucesso!', 'success')
    
    return redirect(url_for('admin_usuarios'))


@app.route('/admin/transacoes')
@login_required
def admin_transacoes():
    """Lista de Transações (Admin)"""
    if not current_user.is_admin:
        flash('Acesso restrito.', 'danger')
        return redirect(url_for('dashboard'))
    
    transacoes = Transacao.query.order_by(Transacao.data.desc()).all()
    return render_template('admin-transacoes.html', transacoes=transacoes)


@app.route('/admin/configuracoes')
@login_required
def admin_configuracoes():
    """Configurações do Sistema"""
    if not current_user.is_admin:
        flash('Acesso restrito.', 'danger')
        return redirect(url_for('dashboard'))
    
    config = ConfiguracaoSistema.get_config()
    return render_template('admin-configuracoes.html', config=config)


@app.route('/admin/salvar-config', methods=['POST'])
@login_required
def admin_salvar_config():
    """Salvar Configurações do Sistema"""
    if not current_user.is_admin:
        flash('Acesso restrito.', 'danger')
        return redirect(url_for('dashboard'))
    
    config = ConfiguracaoSistema.get_config()
    
    config.taxa_emprestimo = float(request.form.get('taxaEmprestimo', 2.49))
    config.taxa_consignado = float(request.form.get('taxaConsignado', 1.29))
    config.taxa_investimento = float(request.form.get('taxaInvestimento', 110))
    config.taxa_financiamento = float(request.form.get('taxaFinanciamento', 1.79))
    config.limite_pix_transacao = float(request.form.get('limitePixTransacao', 10000).replace(',', '.'))
    config.limite_pix_diario = float(request.form.get('limitePixDiario', 50000).replace(',', '.'))
    config.limite_ted = float(request.form.get('limiteTED', 100000).replace(',', '.'))
    config.limite_saque = float(request.form.get('limiteSaque', 5000).replace(',', '.'))
    config.modo_manutencao = 'modoManutencao' in request.form
    
    db.session.commit()
    flash('Configurações salvas com sucesso!', 'success')
    return redirect(url_for('admin_configuracoes'))


# ============================================
# ROTAS - TRANSFERÊNCIAS
# ============================================

@app.route('/transferir', methods=['GET', 'POST'])
@login_required
def transferir():
    """Transferência Pix/TED"""
    if request.method == 'POST':
        conta = Conta.query.filter_by(usuario_id=current_user.id).first()
        
        valor = float(request.form.get('valor', 0).replace(',', '.'))
        chave_pix = request.form.get('chavePix', '')
        destinatario = request.form.get('destinatario', '')
        
        # Verificar saldo
        if conta.saldo < valor:
            flash('Saldo insuficiente para esta transferência.', 'danger')
            return redirect(url_for('transferir'))
        
        # Verificar limite Pix
        config = ConfiguracaoSistema.get_config()
        if valor > config.limite_pix_transacao:
            flash(f'Valor excede o limite de R$ {config.limite_pix_transacao:,.2f} por transação.', 'danger')
            return redirect(url_for('transferir'))
        
        # Criar transação
        transacao = Transacao(
            conta_id=conta.id,
            tipo='pix',
            valor=valor,
            descricao='Transferência Pix',
            destinatario=destinatario,
            chave_pix=chave_pix
        )
        
        # Debitar do saldo
        conta.saldo -= valor
        
        db.session.add(transacao)
        db.session.commit()
        
        flash(f'Transferência de R$ {valor:,.2f} realizada com sucesso!', 'success')
        return redirect(url_for('dashboard'))
    
    return render_template('dashboard.html')


# ============================================
# INICIALIZAÇÃO DO BANCO
# ============================================

def criar_banco():
    """Cria o banco de dados e tabelas"""
    with app.app_context():
        db.create_all()
        
        # Criar usuário admin padrão se não existir
        admin = Usuario.query.filter_by(email='admin@nexusbank.com').first()
        if not admin:
            admin = Usuario(
                nome='Administrador',
                cpf='000.000.000-00',
                email='admin@nexusbank.com',
                telefone='00000000000',
                is_admin=True
            )
            admin.set_senha('Admin@2024')
            db.session.add(admin)
            
            # Criar conta admin
            conta_admin = Conta(
                usuario_id=None,  # será definido após flush
                numero_conta='000001',
                saldo=0.00
            )
            db.session.add(conta_admin)
            
            db.session.commit()
            print('Banco de dados criado com sucesso!')
            print('Admin padrão: admin@nexusbank.com / Admin@2024')


# ============================================
# MAIN
# ============================================

if __name__ == '__main__':
    # Criar banco se não existir
    if not os.path.exists(db_path):
        criar_banco()
    
    # Rodar em modo debug apenas em desenvolvimento
    debug_mode = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'
    app.run(host='0.0.0.0', port=int(os.environ.get('PORT', 5000)), debug=debug_mode)