// js/ui.js

// --- Funções de Notificação ---
export const showMessage = (message, type) => {
    const statusMessage = document.getElementById('status-message');
    if (statusMessage) {
        statusMessage.textContent = message;
        statusMessage.className = `status-message ${type}`;
        statusMessage.style.display = 'block';
        setTimeout(() => statusMessage.style.display = 'none', 5000);
    }
};

export const setAuthMessage = (message, targetElement, type) => {
    if (targetElement) {
        targetElement.textContent = message;
        targetElement.style.color = (type === 'error') ? 'red' : 'green';
    }
};

// --- Funções de Renderização da Tela Principal ---
export function renderPlacas(placasToRender) {
    const container = document.getElementById('placas-container');
    if (!container) return;
    container.innerHTML = '';
    if (placasToRender && placasToRender.length > 0) {
        placasToRender.forEach(placa => {
            const card = document.createElement('div');
            card.className = 'placa-card';
            card.innerHTML = `
                ${placa.imagem ? `<img src="${placa.imagem}" alt="Imagem da Placa">` : ''}
                <h3>Numeração: ${placa.numero_placa || 'N/A'}</h3>
                <p><strong>Rua:</strong> ${placa.nomeDaRua}</p>
                <p><strong>Região:</strong> ${placa.regiao || 'Não informada'}</p>
                <div class="card-actions">
                    <button class="edit-btn" data-id="${placa.id}">Editar</button>
                    <button class="delete-btn" data-id="${placa.id}">Remover</button>
                </div>`;
            container.appendChild(card);
        });
    } else {
        container.innerHTML = '<p style="text-align:center;">Nenhuma placa encontrada.</p>';
    }
}

export function renderPaginationControls(pagination, onPageChange) {
    const container = document.getElementById('pagination-controls');
    if (!container) return;
    container.innerHTML = '';
    if (!pagination || pagination.totalPages <= 1) return;

    const { totalPages, currentPage } = pagination;

    const prevButton = document.createElement('button');
    prevButton.className = 'pagination-btn';
    prevButton.innerText = 'Anterior';
    prevButton.disabled = currentPage === 1;
    prevButton.addEventListener('click', () => onPageChange(currentPage - 1));
    container.appendChild(prevButton);

    const pageIndicator = document.createElement('span');
    pageIndicator.className = 'page-indicator';
    pageIndicator.innerText = `Página ${currentPage} de ${totalPages}`;
    container.appendChild(pageIndicator);

    const nextButton = document.createElement('button');
    nextButton.className = 'pagination-btn';
    nextButton.innerText = 'Próxima';
    nextButton.disabled = currentPage === totalPages;
    nextButton.addEventListener('click', () => onPageChange(currentPage + 1));
    container.appendChild(nextButton);
}

// CORRIGIDO: Função agora lida com um array de objetos (id, nome)
export function renderRegionFilters(regioes, currentRegiaoId) {
    const container = document.getElementById('regiao-filter-container');
    if (!container) return;

    container.innerHTML = ''; // Limpa os botões antigos

    const todasBtn = document.createElement('button');
    todasBtn.className = 'filter-btn';
    todasBtn.dataset.regiao = 'todas';
    todasBtn.textContent = 'Todas';
    if (String(currentRegiaoId) === 'todas') {
        todasBtn.classList.add('active');
    }
    container.appendChild(todasBtn);

    if (regioes && regioes.length > 0) {
        regioes.forEach(regiao => {
            const btn = document.createElement('button');
            btn.className = 'filter-btn';
            btn.dataset.regiao = regiao.id; // O valor do data-attribute é o ID
            btn.textContent = regiao.nome;   // O texto do botão é o Nome
            if (String(regiao.id) === String(currentRegiaoId)) { // Compara os IDs
                btn.classList.add('active');
            }
            container.appendChild(btn);
        });
    }
}

// --- Funções de Preenchimento de UI e Formulários ---
export function populateUserUI(userData) {
    const defaultAvatar = 'https://i.imgur.com/V2s622d.png';
    const userAvatar = userData.avatar_url || defaultAvatar;
    const displayName = userData.nome || userData.username;

    const usernameDisplay = document.getElementById('username-display');
    const userAvatarIcon = document.getElementById('user-avatar-icon');
    const usernamePopup = document.getElementById('username-popup');
    const emailPopup = document.getElementById('email-popup');
    const userAvatarPopup = document.getElementById('user-avatar-popup');

    if (usernameDisplay) usernameDisplay.innerText = displayName;
    if (userAvatarIcon) userAvatarIcon.src = userAvatar;
    if (usernamePopup) usernamePopup.innerText = displayName;
    if (emailPopup) emailPopup.innerText = userData.email;
    if (userAvatarPopup) userAvatarPopup.src = userAvatar;
}

export function populateUserForm(userData) {
    const form = document.getElementById('update-user-form');
    if (!form) return;

    form.querySelector('#user-username').value = userData.username || '';
    form.querySelector('#user-email').value = userData.email || '';
    form.querySelector('#user-nome').value = userData.nome || '';
    form.querySelector('#user-sobrenome').value = userData.sobrenome || '';
    form.querySelector('#user-avatar-url').value = userData.avatar_url || '';
    form.querySelector('#user-password').value = '';
}

export function populateEditForm(placa) {
    document.getElementById('update-id').value = placa.id;
    document.getElementById('update-numero-placa').value = placa.numero_placa || '';
    document.getElementById('update-id-placa').value = placa.id_placa || '';
    document.getElementById('update-coordenadas').value = placa.coordenadas || '';
    document.getElementById('update-nomeDaRua').value = placa.nomeDaRua || '';
    document.getElementById('update-tamanho').value = placa.tamanho || '';
    document.getElementById('update-imagem').value = placa.imagem || '';
    
    document.getElementById('edit-modal-overlay')?.classList.add('show');
}

// --- Funções de Controlo de Pop-up ---
export function showSuccessPopup(message) {
    const popup = document.getElementById('success-popup');
    const messageElement = document.getElementById('success-popup-message');
    if (popup && messageElement) {
        messageElement.textContent = message;
        popup.classList.add('show');
    }
}

export function showErrorPopup(message) {
    const popup = document.getElementById('error-popup');
    const messageElement = document.getElementById('error-popup-message');
    if (popup && messageElement) {
        messageElement.textContent = message;
        popup.classList.add('show');
    }
}

