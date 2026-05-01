// --- SCRIPT.JS - Funções Gerais do Nexus Bank ---

// Taxa CDI anual (110% do CDI conforme combinado)
const TAXA_CDI_ANO = 0.11; // 11% ao ano

/**
 * Simula quanto R$ 1.000,00 renderiam em 12 meses no Nexus Bank
 * Taxa: 110% do CDI
 */
function simularRendimento() {
    // Obter valores dos inputs
    const valorInput = document.getElementById('valorInvestido');
    const tempoInput = document.getElementById('tempoInvestido');
    
    // Parse do valor (remover R$ , converter vírgula em ponto)
    let valor = valorInput.value.replace('R$', '').replace(/\./g, '').replace(',', '.').trim();
    valor = parseFloat(valor) || 1000; // Default R$ 1.000,00
    
    // Obter tempo em meses
    const meses = parseInt(tempoInput.value) || 12;
    
    // Taxa mensal = (1 + taxa_anual)^(1/12) - 1
    // 110% do CDI = 11% ao ano
    const taxaMensal = Math.pow(1 + TAXA_CDI_ANO, 1/12) - 1;
    
    // Juros compostos: VF = VP * (1 + i)^n
    const valorFinal = valor * Math.pow(1 + taxaMensal, meses);
    const rendimento = valorFinal - valor;
    
    // Formatar valores para exibição em BRL
    const formato = {
        style: 'currency',
        currency: 'BRL'
    };
    
    const valorFinalStr = valorFinal.toLocaleString('pt-BR', formato);
    const rendimentoStr = rendimento.toLocaleString('pt-BR', formato);
    
    // Atualizar o resultado na tela
    const resultadoDiv = document.getElementById('resultadoSimulacao');
    if (resultadoDiv) {
        document.getElementById('mesesMostrados').textContent = meses;
        document.getElementById('valorFinal').textContent = valorFinalStr;
        document.getElementById('rendimentoLiquido').textContent = '+ ' + rendimentoStr;
        resultadoDiv.style.display = 'block';
    }
}

/**
 * Máscara para campo de valor monetário
 * Converte para formato brasileiro (R$ 1.000,00)
 */
function formatarMoeda(input) {
    let valor = input.value.replace(/\D/g, '');
    valor = (valor / 100).toFixed(2);
    valor = valor.replace('.', ',');
    input.value = valor;
}

/**
 * Função utilitária para mostrar/esconder saldo
 */
function toggleSaldo(elementId, button) {
    const element = document.getElementById(elementId);
    if (element && button) {
        element.classList.toggle('hidden');
        const icon = button.querySelector('i');
        if (element.classList.contains('hidden')) {
            icon.classList.remove('bi-eye');
            icon.classList.add('bi-eye-slash');
        } else {
            icon.classList.remove('bi-eye-slash');
            icon.classList.add('bi-eye');
        }
    }
}

/**
 * Criar elemento Toast para feedbacks
 */
function criarToast(mensagem, tipo) {
    // Remove toast existente se houver
    const toastExistente = document.querySelector('.toast');
    if (toastExistente) {
        toastExistente.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${tipo}`;
    
    const icon = tipo === 'erro' ? 'bi-exclamation-circle' : (tipo === 'sucesso' ? 'bi-check-circle' : 'bi-info-circle');
    
    toast.innerHTML = `
        <i class="bi ${icon}"></i>
        <span>${mensagem}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="bi bi-x"></i>
        </button>
    `;
    
    document.body.appendChild(toast);
    
    // Auto-remover após 5 segundos
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

/**
 * Validar CPF usando algoritmo oficial brasileiro
 * Algoritmo: Módulo 11
 */
function validarCPF(cpf) {
    // Remove máscara
    const cpfLimpo = cpf.replace(/\D/g, '');
    
    // CPF deve ter 11 dígitos
    if (cpfLimpo.length !== 11) {
        return false;
    }
    
    // Verifica CPFs inválidos conhecidos
    if (/^(\d)\1+$/.test(cpfLimpo)) {
        return false;
    }
    
    // Validação do primeiro dígito verificador
    let soma = 0;
    for (let i = 0; i < 9; i++) {
        soma += parseInt(cpfLimpo[i]) * (10 - i);
    }
    let resto = soma % 11;
    let digito1 = resto < 2 ? 0 : 11 - resto;
    
    if (parseInt(cpfLimpo[9]) !== digito1) {
        return false;
    }
    
    // Validação do segundo dígito verificador
    soma = 0;
    for (let i = 0; i < 10; i++) {
        soma += parseInt(cpfLimpo[i]) * (11 - i);
    }
    resto = soma % 11;
    let digito2 = resto < 2 ? 0 : 11 - resto;
    
    if (parseInt(cpfLimpo[10]) !== digito2) {
        return false;
    }
    
    return true;
}

/**
 * Validar senha com requisitos de segurança
 * Requisitos: 8+ caracteres, pelo menos 1 número, pelo menos 1 símbolo
 */
function validarSenha(senha) {
    if (senha.length < 8) {
        return { valido: false, mensagem: 'A senha deve ter pelo menos 8 caracteres' };
    }
    
    if (!/\d/.test(senha)) {
        return { valido: false, mensagem: 'A senha deve conter pelo menos um número' };
    }
    
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(senha)) {
        return { valido: false, mensagem: 'A senha deve conter pelo menos um símbolo (!@#$%...)' };
    }
    
    return { valido: true, mensagem: 'Senha válida' };
}

/**
 * Máscara para CPF (000.000.000-00)
 */
function mascaraCPF(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);
    
    if (value.length > 9) {
        value = value.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
    } else if (value.length > 6) {
        value = value.replace(/(\d{3})(\d{3})(\d{3})/, '$1.$2.$3');
    } else if (value.length > 3) {
        value = value.replace(/(\d{3})(\d{3})/, '$1.$2');
    }
    
    input.value = value;
}

/**
 * Máscara para Data (DD/MM/AAAA)
 */
function mascaraData(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length > 8) value = value.slice(0, 8);
    
    if (value.length > 4) {
        value = value.replace(/(\d{2})(\d{2})(\d{4})/, '$1/$2/$3');
    } else if (value.length > 2) {
        value = value.replace(/(\d{2})(\d{2})/, '$1/$2');
    }
    
    input.value = value;
}

/**
 * Máscara para Moeda (R$ 0,00)
 */
function mascaraMoeda(input) {
    let value = input.value.replace(/\D/g, '');
    value = (value / 100).toFixed(2);
    value = value.replace('.', ',');
    value = 'R$ ' + value.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    input.value = value;
}

/**
 * Validar campo e mostrar erro
 */
function validarCampo(input, validacao, tipoErro = 'cpf') {
    const grupo = input.closest('.input-group') || input.parentElement;
    const erroExistente = grupo.querySelector('.erro-mensagem');
    
    if (erroExistente) {
        erroExistente.remove();
    }
    
    if (!validacao.valido) {
        input.classList.add('input-erro');
        const erroMsg = document.createElement('span');
        erroMsg.className = 'erro-mensagem';
        erroMsg.style.cssText = 'color: #ff6b6b; font-size: 12px; margin-top: 4px; display: block;';
        erroMsg.textContent = validacao.mensagem;
        grupo.appendChild(erroMsg);
        return false;
    } else {
        input.classList.remove('input-erro');
        return true;
    }
}

// Inicializar eventos quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
    // Aplicar máscara de moeda ao campo de investimento
    const valorInput = document.getElementById('valorInvestido');
    if (valorInput) {
        valorInput.addEventListener('blur', function() {
            formatarMoeda(this);
        });
    }
    
    // Toggle para mostrar/ocultar patrimônio
    const togglePatrimonio = document.getElementById('togglePatrimonio');
    const patrimonioAmount = document.getElementById('patrimonioAmount');
    
    if (togglePatrimonio && patrimonioAmount) {
        togglePatrimonio.addEventListener('click', function() {
            toggleSaldo('patrimonioAmount', this);
        });
    }
    
    // Toggle para mostrar/ocultar saldo (dashboard)
    const toggleBalance = document.getElementById('toggleBalance');
    const balanceAmount = document.getElementById('balanceAmount');
    
    if (toggleBalance && balanceAmount) {
        toggleBalance.addEventListener('click', function() {
            toggleSaldo('balanceAmount', this);
        });
    }
    
    // === MÁSCARAS DE INPUT ===
    
    // Campo CPF no formulário de login
    const cpfLogin = document.getElementById('cpf');
    if (cpfLogin) {
        cpfLogin.addEventListener('input', function() {
            mascaraCPF(this);
        });
    }
    
    // Campo CPF no formulário de cadastro
    const cpfCadastro = document.getElementById('cpf');
    if (cpfCadastro) {
        cpfCadastro.addEventListener('input', function() {
            mascaraCPF(this);
        });
    }
    
    // Campo Telefone
    const telefone = document.getElementById('telefone');
    if (telefone) {
        telefone.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 10) value = value.slice(0, 11);
            if (value.length > 6) {
                value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
            } else if (value.length > 2) {
                value = value.replace(/(\d{2})(\d{4})/, '($1) $2');
            }
            e.target.value = value;
        });
    }
    
    // Campo Data (se existir)
    const dataInput = document.getElementById('data');
    if (dataInput) {
        dataInput.addEventListener('input', function() {
            mascaraData(this);
        });
    }
    
    // Campo Moeda (se existir)
    const moedaInput = document.getElementById('moeda');
    if (moedaInput) {
        moedaInput.addEventListener('input', function() {
            mascaraMoeda(this);
        });
    }
    
    // === VALIDAÇÃO DO FORMULÁRIO DE LOGIN ===
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            let valido = true;
            const cpf = document.getElementById('cpf');
            const senha = document.getElementById('password');
            
            // Validar CPF
            if (cpf && !validarCPF(cpf.value)) {
                criarToast('CPF inválido', 'erro');
                valido = false;
            }
            
            // Validar senha (mínimo 8 caracteres)
            if (senha && senha.value.length < 8) {
                criarToast('A senha deve ter pelo menos 8 caracteres', 'erro');
                valido = false;
            }
            
            if (valido) {
                criarToast('Login realizado com sucesso!', 'sucesso');
                // Redirecionar para dashboard após 1 segundo
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            }
        });
    }
    
    // === VALIDAÇÃO DO FORMULÁRIO DE CADASTRO ===
    const cadastroForm = document.getElementById('cadastroForm');
    if (cadastroForm) {
        // Validação em tempo real do CPF
        const cpfInput = document.getElementById('cpf');
        if (cpfInput) {
            cpfInput.addEventListener('blur', function() {
                if (this.value.replace(/\D/g, '').length === 11) {
                    if (!validarCPF(this.value)) {
                        criarToast('CPF inválido', 'erro');
                        this.classList.add('input-erro');
                    } else {
                        this.classList.remove('input-erro');
                    }
                }
            });
        }
        
        // Validação em tempo real da senha
        const senhaInput = document.getElementById('senha');
        if (senhaInput) {
            senhaInput.addEventListener('blur', function() {
                const resultado = validarSenha(this.value);
                if (!resultado.valido) {
                    criarToast(resultado.mensagem, 'erro');
                    this.classList.add('input-erro');
                } else {
                    this.classList.remove('input-erro');
                }
            });
        }
        
        cadastroForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            let valido = true;
            const cpf = document.getElementById('cpf');
            const senha = document.getElementById('senha');
            const confirmarSenha = document.getElementById('confirmarSenha');
            const termos = document.getElementById('termos');
            
            // Validar CPF
            if (cpf && !validarCPF(cpf.value)) {
                criarToast('CPF inválido', 'erro');
                valido = false;
            }
            
            // Validar senha
            if (senha) {
                const resultadoSenha = validarSenha(senha.value);
                if (!resultadoSenha.valido) {
                    criarToast(resultadoSenha.mensagem, 'erro');
                    valido = false;
                }
            }
            
            // Validar confirmação de senha
            if (senha && confirmarSenha && senha.value !== confirmarSenha.value) {
                criarToast('As senhas não conferem', 'erro');
                valido = false;
            }
            
            // Validar termos
            if (termos && !termos.checked) {
                criarToast('Você deve aceitar os Termos de Uso', 'erro');
                valido = false;
            }
            
            if (valido) {
                criarToast('Conta criada com sucesso!', 'sucesso');
                // Redirecionar para dashboard após 1 segundo
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            }
        });
    }
});
