// cartoes.js - Funcionalidades da Página de Cartões

document.addEventListener('DOMContentLoaded', function() {
    
    // Girar Cartão
    const cardFlip = document.getElementById('cardFlip');
    
    if (cardFlip) {
        cardFlip.addEventListener('click', () => {
            cardFlip.classList.toggle('flipped');
        });
    }
    
    // Slider de Limite
    const limitSlider = document.getElementById('limitSlider');
    const limitValue = document.getElementById('limitValue');
    
    if (limitSlider) {
        limitSlider.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value).toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL'
            });
            limitValue.textContent = value;
        });
    }
    
    // Bloquear Cartão
    const blockCard = document.getElementById('blockCard');
    
    if (blockCard) {
        blockCard.addEventListener('click', () => {
            const isBlocked = blockCard.querySelector('i').classList.contains('bi-unlock');
            
            if (isBlocked) {
                // Desbloquear
                blockCard.innerHTML = '<i class="bi bi-lock"></i><span>Bloquear Cartão</span>';
                blockCard.style.borderColor = 'var(--border-glass)';
                alert('Cartão desbloqueado com sucesso!');
            } else {
                // Bloquear
                if (confirm('Tem certeza que deseja bloquear este cartão?')) {
                    blockCard.innerHTML = '<i class="bi bi-unlock"></i><span>Desbloquear Cartão</span>';
                    blockCard.style.borderColor = '#ff4757';
                    alert('Cartão bloqueado com sucesso!');
                }
            }
        });
    }
    
    // Animação de entrada
    const sections = document.querySelectorAll('.card-showcase, .card-actions, .limit-section, .invoice-section, .purchases-section');
    
    sections.forEach((section, index) => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            section.style.transition = 'all 0.5s ease';
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        }, 100 * index);
    });
    
    console.log('Página de cartões carregada!');
});