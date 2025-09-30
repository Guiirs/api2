document.addEventListener('DOMContentLoaded', () => {
    const apiBaseUrl = 'http://localhost:3000';
    const contentContainer = document.getElementById('content-container');

    // --- Variáveis de Estado ---
    let currentPage = 1;
    let currentRegiao = 'todas';
    let currentSortBy = 'id';
    let currentOrder = 'desc';
    const itemsPerPage = 10;

    // --- Funções de Utilidade ---
    const showMessage = (message, type) => {
        const statusMessage = document.getElementById('status-message');
        if (statusMessage) {
            statusMessage.textContent = message;
            statusMessage.className = `status-message ${type}`;
            statusMessage.style.display = 'block';
            setTimeout(() => statusMessage.style.display = 'none', 5000);
        }
    };

    const setAuthMessage = (message, targetElement, type) => {
        if (targetElement) {
            targetElement.textContent = message;
            targetElement.style.color = (type === 'error') ? 'red' : 'green';
        }
    };
    
    // --- Lógica de Navegação e Carregamento ---
    const loadSection = async (page) => {
        try {
            const response = await fetch(`html/${page}.html`);
            if (!response.ok) return false;
            contentContainer.innerHTML = await response.text();
            return true;
        } catch (error) {
            console.error(`Erro na requisição para html/${page}.html:`, error);
            return false;
        }
    };

    const navigateTo = (page) => {
        loadSection(page).then(success => {
            if (success) {
                initializePage(page);
            } else {
                contentContainer.innerHTML = '<h2>Erro ao carregar o conteúdo.</h2>';
            }
        });
    };

    const initializePage = (page) => {
        const mainHeader = document.getElementById('main-header');
        const token = localStorage.getItem('token');
        
        if (mainHeader) {
            if (page === 'placas' || page === 'user') {
                mainHeader.style.display = 'block';
            } else {
                mainHeader.style.display = 'none';
            }
        }
        
        setupThemeToggle();
        if (token) {
            setupUserPopupMenu();
            setupModalListeners();
        }

        switch (page) {
            case 'placas':
                setupPlacasListeners();
                setupRetractableMenus();
                if (token) {
                    fetchPlacas(1, currentRegiao, currentSortBy, currentOrder);
                    fetchUserData();
                }
                break;
            case 'user':
                setupUserListeners();
                if (token) fetchUserData();
                break;
            case 'login':
            case 'register':
            case 'forgot-password':
                setupAuthListeners();
                break;
        }
        setupNavigationListeners();
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        const mainHeader = document.getElementById('main-header');
        if (mainHeader) mainHeader.style.display = 'none';
        navigateTo('login');
        setTimeout(() => {
            const loginMessage = document.getElementById('login-message');
            if (loginMessage) setAuthMessage('Você foi desconectado com sucesso.', loginMessage, 'success');
        }, 100);
    };

    // --- Funções de Dados (API) ---
    const fetchPlacas = async (page = 1, regiao = 'todas', sortBy = 'id', order = 'desc') => {
        const token = localStorage.getItem('token');
        if (!token) return;
        let url = `${apiBaseUrl}/placas?page=${page}&limit=${itemsPerPage}&sortBy=${sortBy}&order=${order}`;
        if (regiao !== 'todas') {
            url += `&regiao=${regiao}`;
        }
        try {
            const response = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
            if (response.status === 401) {
                handleLogout();
                return;
            }
            if (!response.ok) throw new Error('Erro ao buscar as placas.');
            const result = await response.json();
            renderPlacas(result.data);
            renderPaginationControls(result.pagination);
            currentPage = page;
            currentRegiao = regiao;
            currentSortBy = sortBy;
            currentOrder = order;
        } catch (error) {
            showMessage(`Erro: ${error.message}`, 'error');
        }
    };

    const fetchUserData = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
            const response = await fetch(`${apiBaseUrl}/user/me`, { headers: { 'Authorization': `Bearer ${token}` } });
            if (!response.ok) {
                if(response.status === 404) handleLogout();
                throw new Error('Falha ao buscar dados do usuário.');
            }
            const userData = await response.json();
            const defaultAvatar = 'https://i.imgur.com/V2s622d.png';
            const userAvatar = userData.avatar_url || defaultAvatar;
            const displayName = userData.nome || userData.username;
            if (document.getElementById('user-username')) document.getElementById('user-username').value = userData.username;
            if (document.getElementById('user-email')) document.getElementById('user-email').value = userData.email;
            if (document.getElementById('user-nome')) document.getElementById('user-nome').value = userData.nome || '';
            if (document.getElementById('user-sobrenome')) document.getElementById('user-sobrenome').value = userData.sobrenome || '';
            if (document.getElementById('user-avatar-url')) document.getElementById('user-avatar-url').value = userData.avatar_url || '';
            if (document.getElementById('username-display')) document.getElementById('username-display').innerText = displayName;
            if (document.getElementById('username-popup')) document.getElementById('username-popup').innerText = displayName;
            if (document.getElementById('email-popup')) document.getElementById('email-popup').innerText = userData.email;
            if (document.getElementById('user-avatar-icon')) document.getElementById('user-avatar-icon').src = userAvatar;
            if (document.getElementById('user-avatar-popup')) document.getElementById('user-avatar-popup').src = userAvatar;
        } catch (error) {
            showMessage(error.message, 'error');
        }
    };

    // --- Funções de Renderização e UI ---
    const renderPlacas = (placasToRender) => {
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
                    <p><strong>Coordenadas:</strong> ${placa.coordenadas}</p>
                    <p><strong>Tamanho:</strong> ${placa.tamanho}</p>
                    <p><strong>ID Gerado:</strong> ${placa.id_placa}</p>
                    <p><strong>Região:</strong> ${placa.regiao || 'Não informada'}</p>
                    <div class="card-actions">
                        <button class="edit-btn" data-id="${placa.id}">Editar</button>
                        <button class="delete-btn" data-id="${placa.id}">Remover</button>
                    </div>`;
                placasContainer.appendChild(placaCard);
            });
        } else {
            placasContainer.innerHTML = '<p style="text-align:center;">Nenhuma placa encontrada para esta região.</p>';
        }
    };
    
    const renderPaginationControls = (pagination) => {
        const paginationContainer = document.getElementById('pagination-controls');
        if (!paginationContainer) return;
        paginationContainer.innerHTML = '';
        if (!pagination || pagination.totalPages <= 1) return;
        const { totalPages, currentPage } = pagination;
        const prevButton = document.createElement('button');
        prevButton.className = 'pagination-btn';
        prevButton.innerText = 'Anterior';
        prevButton.disabled = currentPage === 1;
        prevButton.addEventListener('click', () => fetchPlacas(currentPage - 1, currentRegiao, currentSortBy, currentOrder));
        paginationContainer.appendChild(prevButton);
        const pageIndicator = document.createElement('span');
        pageIndicator.className = 'page-indicator';
        pageIndicator.innerText = `Página ${currentPage} de ${totalPages}`;
        paginationContainer.appendChild(pageIndicator);
        const nextButton = document.createElement('button');
        nextButton.className = 'pagination-btn';
        nextButton.innerText = 'Próxima';
        nextButton.disabled = currentPage === totalPages;
        nextButton.addEventListener('click', () => fetchPlacas(currentPage + 1, currentRegiao, currentSortBy, currentOrder));
        paginationContainer.appendChild(nextButton);
    };

    const filterPlacasByRegiao = (regiao) => {
        document.querySelectorAll('.regiao-filter .filter-btn').forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.querySelector(`[data-regiao="${regiao}"]`);
        if (activeBtn) activeBtn.classList.add('active');
        fetchPlacas(1, regiao, currentSortBy, currentOrder);
    };

    // --- Setup de Event Listeners ---
    const setupNavigationListeners = () => {
        document.getElementById('show-register')?.addEventListener('click', () => navigateTo('register'));
        document.getElementById('show-login')?.addEventListener('click', () => navigateTo('login'));
        document.getElementById('show-login-from-forgot')?.addEventListener('click', () => navigateTo('login'));
        document.getElementById('show-forgot-password')?.addEventListener('click', () => navigateTo('forgot-password'));
        document.getElementById('show-user-area')?.addEventListener('click', (e) => { e.preventDefault(); navigateTo('user'); });
        document.getElementById('show-placas-area')?.addEventListener('click', (e) => { e.preventDefault(); navigateTo('placas'); });
        document.getElementById('logout-button')?.addEventListener('click', handleLogout);
    };

    const setupAuthListeners = () => {
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
    
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const username = document.getElementById('username').value;
                const password = document.getElementById('password').value;
                const loginMessage = loginForm.querySelector('#login-message');
                try {
                    const response = await fetch(`${apiBaseUrl}/auth/login`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ username, password })
                    });
                    const data = await response.json();
                    if (!response.ok) {
                        if (response.status === 400 && data.errors) {
                             const errorMsg = data.errors.map(err => Object.values(err)[0]).join(' ');
                             setAuthMessage(errorMsg, loginMessage, 'error');
                        } else {
                             setAuthMessage(data.message || 'Erro desconhecido.', loginMessage, 'error');
                        }
                        return;
                    }
                    localStorage.setItem('token', data.token);
                    navigateTo('placas');
                } catch (error) {
                    setAuthMessage(`Erro de conexão: ${error.message}`, loginMessage, 'error');
                }
            });
        }
    
        if (registerForm) {
            registerForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const registerMessage = document.getElementById('register-message');
                const termsAccepted = document.getElementById('terms-checkbox')?.checked;
                if (!termsAccepted) {
                    setAuthMessage('Você deve aceitar os termos de uso para se registrar.', registerMessage, 'error');
                    return;
                }
                const userData = {
                    username: document.getElementById('reg-username').value,
                    password: document.getElementById('reg-password').value,
                    email: document.getElementById('reg-email').value,
                    nome: document.getElementById('reg-nome').value,
                    sobrenome: document.getElementById('reg-sobrenome').value,
                };
                try {
                    const response = await fetch(`${apiBaseUrl}/auth/register`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(userData)
                    });
                    const data = await response.json();
                    if (!response.ok) {
                         if (response.status === 400 && data.errors) {
                             const errorMsg = data.errors.map(err => Object.values(err)[0]).join(' ');
                             setAuthMessage(errorMsg, registerMessage, 'error');
                        } else {
                             setAuthMessage(data.message || 'Erro desconhecido.', registerMessage, 'error');
                        }
                        return;
                    }
                    navigateTo('login');
                    setTimeout(() => {
                        setAuthMessage('Conta criada com sucesso! Faça login para continuar.', document.getElementById('login-message'), 'success');
                    }, 100);
                } catch (error) {
                    setAuthMessage(`Erro: ${error.message}`, registerMessage, 'error');
                }
            });
        }
    };

    const setupUserListeners = () => {
        const updateUserForm = document.getElementById('update-user-form');
        const backBtn = document.getElementById('back-to-dashboard-btn');

        if (updateUserForm) {
            updateUserForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const updatedData = {
                    username: document.getElementById('user-username').value,
                    email: document.getElementById('user-email').value,
                    nome: document.getElementById('user-nome').value,
                    sobrenome: document.getElementById('user-sobrenome').value,
                    password: document.getElementById('user-password').value,
                    avatar_url: document.getElementById('user-avatar-url').value
                };
                if (!updatedData.password) delete updatedData.password;
                const token = localStorage.getItem('token');
                try {
                    const response = await fetch(`${apiBaseUrl}/user/me`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                        body: JSON.stringify(updatedData)
                    });
                    if (!response.ok) {
                        const data = await response.json();
                        throw new Error(data.message);
                    }
                    showMessage('Dados atualizados com sucesso!', 'success');
                    document.getElementById('user-password').value = '';
                    fetchUserData(); 
                } catch (error) {
                    showMessage(`Erro ao atualizar dados: ${error.message}`, 'error');
                }
            });
        }

        if (backBtn) {
            backBtn.addEventListener('click', () => {
                navigateTo('placas');
            });
        }
    };
    
    const setupPlacasListeners = () => {
        const addForm = document.getElementById('add-form');
        const updateForm = document.getElementById('update-form');
        const filterButtons = document.querySelectorAll('.regiao-filter .filter-btn');
        const placasContainer = document.getElementById('placas-container');
        const sortSelect = document.getElementById('sort-by-select');
        const addModal = document.getElementById('add-modal-overlay');
        const editModal = document.getElementById('edit-modal-overlay');

        if (addForm) {
            addForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const novaPlaca = {
                    numero_placa: document.getElementById('add-numero-placa').value,
                    coordenadas: document.getElementById('add-coordenadas').value,
                    nomeDaRua: document.getElementById('add-nomeDaRua').value,
                    tamanho: document.getElementById('add-tamanho').value,
                    imagem: document.getElementById('add-imagem').value || null,
                    regiao: document.getElementById('add-regiao').value || null
                };
                const token = localStorage.getItem('token');
                try {
                    const response = await fetch(`${apiBaseUrl}/placas`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                        body: JSON.stringify(novaPlaca)
                    });
                    if (!response.ok) throw new Error('Falha ao adicionar placa.');
                    showMessage('Placa adicionada com sucesso!', 'success');
                    addForm.reset();
                    addModal?.classList.remove('show');
                    fetchPlacas(1, currentRegiao, currentSortBy, currentOrder);
                } catch (error) {
                    showMessage(`Erro: ${error.message}`, 'error');
                }
            });
        }

        if (placasContainer) {
            placasContainer.addEventListener('click', async (e) => {
                const token = localStorage.getItem('token');
                const target = e.target.closest('button');
                if (!target) return;

                if (target.classList.contains('delete-btn')) {
                    const id = target.dataset.id;
                    if (confirm('Tem certeza que deseja remover esta placa?')) {
                        try {
                            const response = await fetch(`${apiBaseUrl}/placas/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
                            if (!response.ok) throw new Error('Erro ao remover a placa.');
                            showMessage('Placa removida com sucesso!', 'success');
                            fetchPlacas(currentPage, currentRegiao, currentSortBy, currentOrder);
                        } catch (error) {
                            showMessage(`Erro: ${error.message}`, 'error');
                        }
                    }
                }
                if (target.classList.contains('edit-btn')) {
                    const id = target.dataset.id;
                    try {
                        const response = await fetch(`${apiBaseUrl}/placas/${id}`, { headers: { 'Authorization': `Bearer ${token}` } });
                        if (!response.ok) throw new Error('Não foi possível buscar dados da placa.');
                        const placa = await response.json();
                        document.getElementById('update-id').value = placa.id;
                        document.getElementById('update-numero-placa').value = placa.numero_placa || '';
                        document.getElementById('update-id-placa').value = placa.id_placa;
                        document.getElementById('update-coordenadas').value = placa.coordenadas;
                        document.getElementById('update-nomeDaRua').value = placa.nomeDaRua;
                        document.getElementById('update-tamanho').value = placa.tamanho;
                        document.getElementById('update-imagem').value = placa.imagem || '';
                        document.getElementById('update-regiao').value = placa.regiao || '';
                        editModal?.classList.add('show');
                    } catch(error) {
                        showMessage(error.message, 'error');
                    }
                }
            });
        }
        
        if (updateForm) {
            updateForm.addEventListener('submit', async (e) => {
                 e.preventDefault();
                 const id = document.getElementById('update-id').value;
                 const placaAtualizada = {
                    numero_placa: document.getElementById('update-numero-placa').value,
                    id_placa: document.getElementById('update-id-placa').value,
                    coordenadas: document.getElementById('update-coordenadas').value,
                    nomeDaRua: document.getElementById('update-nomeDaRua').value,
                    tamanho: document.getElementById('update-tamanho').value,
                    imagem: document.getElementById('update-imagem').value || null,
                    regiao: document.getElementById('update-regiao').value || null
                };
                const token = localStorage.getItem('token');
                try {
                    const response = await fetch(`${apiBaseUrl}/placas/${id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                        body: JSON.stringify(placaAtualizada)
                    });
                    if (!response.ok) throw new Error('Falha ao atualizar a placa.');
                    showMessage('Placa atualizada com sucesso!', 'success');
                    updateForm.reset();
                    editModal?.classList.remove('show');
                    fetchPlacas(currentPage, currentRegiao, currentSortBy, currentOrder);
                } catch (error) {
                    showMessage(`Erro: ${error.message}`, 'error');
                }
            });
        }

        if (filterButtons) {
            filterButtons.forEach(button => {
                button.addEventListener('click', () => {
                    filterPlacasByRegiao(button.dataset.regiao);
                });
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                const value = e.target.value;
                const [sortBy, order] = value.split('-');
                fetchPlacas(1, currentRegiao, sortBy, order);
            });
        }
    };
    
    const setupThemeToggle = () => {
        const themeToggleButton = document.getElementById('theme-toggle-btn');
        if (!themeToggleButton) return;
        const currentTheme = localStorage.getItem('theme');
        if (currentTheme === 'dark-theme') {
            document.body.classList.add('dark-theme');
        }
        themeToggleButton.addEventListener('click', () => {
            document.body.classList.toggle('dark-theme');
            if (document.body.classList.contains('dark-theme')) {
                localStorage.setItem('theme', 'dark-theme');
            } else {
                localStorage.removeItem('theme');
            }
        });
    };

    const setupRetractableMenus = () => {
        const retractableHeaders = document.querySelectorAll('.retractable-header');
        retractableHeaders.forEach(header => {
            header.addEventListener('click', () => {
                const retractableContainer = header.closest('.retractable');
                if (retractableContainer) {
                    retractableContainer.classList.toggle('active');
                }
            });
        });
    };

    const setupUserPopupMenu = () => {
        const trigger = document.getElementById('user-menu-trigger');
        const popup = document.getElementById('user-popup-menu');
        const editProfileBtn = document.getElementById('edit-profile-btn');
        const logoutBtn = document.getElementById('logout-btn-popup');
        if (!trigger || !popup) return;
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            popup.classList.toggle('show');
        });
        window.addEventListener('click', () => {
            if (popup.classList.contains('show')) {
                popup.classList.remove('show');
            }
        });
        popup.addEventListener('click', (e) => e.stopPropagation());
        if (editProfileBtn) {
            editProfileBtn.addEventListener('click', () => {
                navigateTo('user');
                popup.classList.remove('show');
            });
        }
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                popup.classList.remove('show');
                handleLogout();
            });
        }
    };

    const setupModalListeners = () => {
        const addModal = document.getElementById('add-modal-overlay');
        const editModal = document.getElementById('edit-modal-overlay');
        const addPlacaBtn = document.getElementById('add-placa-btn');
        const closeButtons = document.querySelectorAll('.modal-close-btn');
        const cancelUpdateBtn = document.getElementById('cancel-update');

        const closeModal = () => {
            addModal?.classList.remove('show');
            editModal?.classList.remove('show');
        };

        if (addPlacaBtn) {
            addPlacaBtn.addEventListener('click', () => {
                const addRegiaoInput = document.getElementById('add-regiao');
                const addForm = document.getElementById('add-form');
                if(addForm) addForm.reset();
                if(addRegiaoInput && currentRegiao !== 'todas') {
                    addRegiaoInput.value = currentRegiao;
                }
                addModal?.classList.add('show');
            });
        }

        closeButtons.forEach(btn => btn.addEventListener('click', closeModal));
        if(cancelUpdateBtn) cancelUpdateBtn.addEventListener('click', closeModal);
        addModal?.addEventListener('click', (e) => { if (e.target === addModal) closeModal(); });
        editModal?.addEventListener('click', (e) => { if (e.target === editModal) closeModal(); });
    };

    // --- Inicialização da Aplicação ---
    const initializeApp = () => {
        const token = localStorage.getItem('token');
        if (token) {
            navigateTo('placas');
        } else {
            navigateTo('login');
        }
    };

    initializeApp();
});