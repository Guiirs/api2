// public/js/ui.js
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

export const renderPlacas = (placasToRender) => {
    const placasContainer = document.getElementById('placas-container');
    if (!placasContainer) return;
    placasContainer.innerHTML = '';
    if (placasToRender && placasToRender.length > 0) {
        placasToRender.forEach((placa) => {
            const placaCard = document.createElement('div');
            placaCard.className = 'placa-card';
            placaCard.innerHTML = `
                ${placa.imagem ? `<img src="${placa.imagem}" alt="Imagem da Placa">` : ''}
                <h3>Numeração: ${placa.numero_placa || 'N/A'}</h3>
                <p><strong>Rua:</strong> ${placa.nomeDaRua}</p>
                <p><strong>ID Gerado:</strong> ${placa.id_placa}</p>
                <p><strong>Região:</strong> ${placa.regiao || 'Não informada'}</p>
                <div class="card-actions">
                    <button class="edit-btn" data-id="${placa.id}">Editar</button>
                    <button class="delete-btn" data-id="${placa.id}">Remover</button>
                </div>`;
            placasContainer.appendChild(placaCard);
        });
    } else {
        placasContainer.innerHTML = '<p style="text-align:center;">Nenhuma placa encontrada.</p>';
    }
};

export const renderPaginationControls = (pagination, onPageChange) => {
    const paginationContainer = document.getElementById('pagination-controls');
    if (!paginationContainer) return;
    paginationContainer.innerHTML = '';
    if (!pagination || pagination.totalPages <= 1) return;
    const { totalPages, currentPage } = pagination;
    
    const prevButton = document.createElement('button');
    prevButton.className = 'pagination-btn';
    prevButton.innerText = 'Anterior';
    prevButton.disabled = currentPage === 1;
    prevButton.addEventListener('click', () => onPageChange(currentPage - 1));
    paginationContainer.appendChild(prevButton);

    const pageIndicator = document.createElement('span');
    pageIndicator.className = 'page-indicator';
    pageIndicator.innerText = `Página ${currentPage} de ${totalPages}`;
    paginationContainer.appendChild(pageIndicator);

    const nextButton = document.createElement('button');
    nextButton.className = 'pagination-btn';
    nextButton.innerText = 'Próxima';
    nextButton.disabled = currentPage === totalPages;
    nextButton.addEventListener('click', () => onPageChange(currentPage + 1));
    paginationContainer.appendChild(nextButton);
};

export const populateUserForm = (userData) => {
    if (document.getElementById('user-username')) document.getElementById('user-username').value = userData.username;
    if (document.getElementById('user-email')) document.getElementById('user-email').value = userData.email;
    if (document.getElementById('user-nome')) document.getElementById('user-nome').value = userData.nome || '';
    if (document.getElementById('user-sobrenome')) document.getElementById('user-sobrenome').value = userData.sobrenome || '';
    if (document.getElementById('user-avatar-url')) document.getElementById('user-avatar-url').value = userData.avatar_url || '';
};

export const updateHeaderAndMenu = (userData) => {
    const defaultAvatar = 'https://i.imgur.com/V2s622d.png';
    const userAvatar = userData.avatar_url || defaultAvatar;
    const displayName = userData.nome || userData.username;
    if (document.getElementById('username-display')) document.getElementById('username-display').innerText = displayName;
    if (document.getElementById('username-popup')) document.getElementById('username-popup').innerText = displayName;
    if (document.getElementById('email-popup')) document.getElementById('email-popup').innerText = userData.email;
    if (document.getElementById('user-avatar-icon')) document.getElementById('user-avatar-icon').src = userAvatar;
    if (document.getElementById('user-avatar-popup')) document.getElementById('user-avatar-popup').src = userAvatar;
};

export const populateUpdateForm = (placa) => {
    document.getElementById('update-id').value = placa.id;
    document.getElementById('update-numero-placa').value = placa.numero_placa || '';
    document.getElementById('update-id-placa').value = placa.id_placa;
    document.getElementById('update-coordenadas').value = placa.coordenadas;
    document.getElementById('update-nomeDaRua').value = placa.nomeDaRua;
    document.getElementById('update-tamanho').value = placa.tamanho;
    document.getElementById('update-imagem').value = placa.imagem || '';
    document.getElementById('update-regiao').value = placa.regiao || '';
};

export const showModal = (modalId) => document.getElementById(modalId)?.classList.add('show');
export const hideModal = (modalId) => document.getElementById(modalId)?.classList.remove('show');