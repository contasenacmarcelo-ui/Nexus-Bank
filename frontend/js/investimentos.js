// --- INVESTIMENTOS.JS - Funções da Página de Investimentos ---

// Taxa CDI anual (110% conforme solicitado)
const TAXA_CDI_ANO = 0.11; // 11% ao ano (110% do CDI)

// Função para simular rendimento de R$ 1.000,00 em 12 meses
function simularRendimento() {
    // Obter valores dos inputs
    const valorInput = document.getElementById('valorInvestido');
    const tempoInput = document.getElementById('tempoInvestido');
    
    // Parse do valor (remover R$ , converter vírgula em ponto)
    let valor = valorInput.value.replace('R$', '').replace(/\./g, '').replace(',', '.').trim();
    valor = parseFloat(valor) || 1000; // Default R$ 1.000,00
    
    // Obter tempo em meses
    const meses = parseInt(tempoInput.value) || 12;
    
    // Calcular rendimento
    // Taxa mensal = (1 + taxa_anual)^(1/12) - 1
    const taxaMensal = Math.pow(1 + TAXA_CDI_ANO, 1/12) - 1;
    
    // Juros compostos: VF = VP * (1 + i)^n
    const valorFinal = valor * Math.pow(1 + taxaMensal, meses);
    const rendimento = valorFinal - valor;
    
    // Formatar valores para exibição
    const formato = {
        style: 'currency',
        currency: 'BRL'
    };
    
    const valorFinalStr = valorFinal.toLocaleString('pt-BR', formato);
    const rendimentoStr = rendimento.toLocaleString('pt-BR', formato);
    
    // Atualizar o resultado na tela
    document.getElementById('mesesMostrados').textContent = meses;
    document.getElementById('valorFinal').textContent = valorFinalStr;
    document.getElementById('rendimentoLiquido').textContent = '+ ' + rendimentoStr;
    
    // Mostrar o resultado
    document.getElementById('resultadoSimulacao').style.display = 'block';
}

// Máscara para o campo de valor monetário
function formatarMoeda(input) {
    let valor = input.value.replace(/\D/g, '');
    valor = (valor / 100).toFixed(2);
    valor = valor.replace('.', ',');
    input.value = valor;
}

// Inicializar eventos quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
    // Aplicar máscara de moeda ao campo de valor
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
            patrimonioAmount.classList.toggle('hidden');
            const icon = this.querySelector('i');
            if (patrimonioAmount.classList.contains('hidden')) {
                icon.classList.remove('bi-eye');
                icon.classList.add('bi-eye-slash');
            } else {
                icon.classList.remove('bi-eye-slash');
                icon.classList.add('bi-eye');
            }
        });
    }
});
