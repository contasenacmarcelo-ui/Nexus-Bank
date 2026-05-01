// ajuda.js - Funcionalidades da Central de Ajuda

document.addEventListener('DOMContentLoaded', function() {
    
    // Accordion
    const accordionItems = document.querySelectorAll('.accordion-item');
    
    accordionItems.forEach(item => {
        const header = item.querySelector('.accordion-header');
        
        header.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Fechar todos
            accordionItems.forEach(i => i.classList.remove('active'));
            
            // Abrir o clicado se não estava ativo
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
    
    // Busca
    const searchInput = document.getElementById('searchInput');
    const accordion = document.querySelectorAll('.accordion-item');
    
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            
            accordion.forEach(item => {
                const header = item.querySelector('.accordion-header span').textContent.toLowerCase();
                const content = item.querySelector('.accordion-content').textContent.toLowerCase();
                
                if (header.includes(searchTerm) || content.includes(searchTerm)) {
                    item.classList.remove('hidden');
                    item.classList.add('highlight');
                } else {
                    item.classList.add('hidden');
                    item.classList.remove('highlight');
                }
            });
        });
    }
    
    // Tags de busca rápida
    const tags = document.querySelectorAll('.tag');
    
    tags.forEach(tag => {
        tag.addEventListener('click', () => {
            const tagText = tag.textContent.toLowerCase();
            
            // Filtrar por categoria
            accordion.forEach(item => {
                const category = item.getAttribute('data-category');
                const tagCategory = tagText.replace('ã', 'a');
                
                if (category === tagCategory || tagCategory === 'pix') {
                    if (category === 'pix') {
                        item.classList.remove('hidden');
                    }
                }
            });
            
            // Focar na busca
            searchInput.focus();
        });
    });
    
    // Categorias
    const categoryCards = document.querySelectorAll('.category-card');
    
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const category = card.getAttribute('data-category');
            
            // Mostrar apenas itens da categoria
            accordion.forEach(item => {
                const itemCategory = item.getAttribute('data-category');
                
                if (itemCategory === category) {
                    item.classList.remove('hidden');
                } else {
                    item.classList.add('hidden');
                }
            });
            
            // Scroll para FAQ
            document.querySelector('.faq-section').scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
});