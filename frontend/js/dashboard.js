// dashboard.js - Funcionalidades do Dashboard

document.addEventListener('DOMContentLoaded', function() {
    
    // Toggle Saldo
    const toggleBalance = document.getElementById('toggleBalance');
    const balanceAmount = document.getElementById('balanceAmount');
    let balanceVisible = true;
    
    if (toggleBalance) {
        toggleBalance.addEventListener('click', () => {
            balanceVisible = !balanceVisible;
            
            if (balanceVisible) {
                balanceAmount.textContent = 'R$ 15.450,00';
                balanceAmount.classList.remove('hidden');
                toggleBalance.innerHTML = '<i class="bi bi-eye"></i>';
            } else {
                balanceAmount.textContent = '•••• •••';
                balanceAmount.classList.add('hidden');
                toggleBalance.innerHTML = '<i class="bi bi-eye-slash"></i>';
            }
        });
    }
    
    // Notificações - exemplo de clique
    const iconBtns = document.querySelectorAll('.icon-btn');
    
    iconBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            console.log('Notificação clicada');
        });
    });
    
    // Animação de entrada dos elementos
    const cards = document.querySelectorAll('.shortcut-card, .transaction-item, .mini-card');
    
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'all 0.4s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 100 * index);
    });
    
    // Formatar valores monetários
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    };
    
    // Exemplo de atualização de saldo (simulado)
    console.log('Dashboard carregado com sucesso!');
});