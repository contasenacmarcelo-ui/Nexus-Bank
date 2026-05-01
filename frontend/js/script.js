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
});
