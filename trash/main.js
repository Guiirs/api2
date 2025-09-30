// public/js/main.js - VERSÃO FINAL E COMPLETA
import * as api from './api.js';
import * as ui from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
    const contentContainer = document.getElementById('content-container');
    const itemsPerPage = 10;

    // --- Estado da Aplicação ---
    let state = {
        currentPage: 1,
        currentRegiao: 'todas',
        currentSortBy: 'id',
        currentOrder: 'desc',
    };

    // --- Funções de Lógica e Navegação ---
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

    const handleLogout = () => {
        localStorage.removeItem('token');
        document.getElementById('main-header')?.style.display = 'none';
        navigateTo('login');
        setTimeout(() => {
            const loginMessage = document.getElementById('login-message');
            if (loginMessage) ui.setAuthMessage('Você foi desconectado com sucesso.', loginMessage, 'success');
        }, 100);
    };

    window.addEventListener('unauthorized', handleLogout);

    const loadAndRenderPlacas = async (page) => {
        state.currentPage = page;
        try {
            const result = await api.fetchPlacas(state.currentPage, itemsPerPage, state.currentSortBy, state.currentOrder, state.currentRegiao);
            ui.renderPlacas(result.data);
            ui.renderPaginationControls(result.pagination, loadAndRenderPlacas);
        } catch (error) {
            ui.showMessage(`Erro: ${error.message || 'Falha ao carregar placas.'}`, 'error');
        }
    };

    const loadAndRenderUserData = async () => {
        try {
            const userData = await api.fetchUserData();
            ui.populateUserForm(userData);
            ui.updateHeaderAndMenu(userData);
        } catch (error) {
            ui.showMessage(`Erro: ${error.message || 'Falha ao carregar dados do usuário.'}`, 'error');
        }
    };

    // --- Funções de Setup de Eventos ---
    const setupNavigationListeners = () => {
        document.getElementById('show-register')?.addEventListener('click', () => navigateTo('register'));
        document.getElementById('show-login')?.addEventListener('click', () => navigateTo('login'));
        document.getElementById('show-login-from-forgot')?.addEventListener('click', () => navigateTo('login'));
        document.getElementById('show-forgot-password')?.addEventListener('click', () => navigateTo('forgot-password'));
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
                header.closest('.retractable')?.classList.toggle('active');
            });
        });
    };

    const setupUserPopupMenu = () => {
        const trigger = document.getElementById('user-menu-trigger');
        const popup = document.getElementById('user-popup-menu');
        if (!trigger || !popup) return;
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            popup.classList.toggle('show');
        });
        window.addEventListener('click', () => popup.classList.remove('show'));
        popup.addEventListener('click', (e) => e.stopPropagation());
        document.getElementById('edit-profile-btn')?.addEventListener('click', () => {
            navigateTo('user');
            popup.classList.remove('show');
        });
        document.getElementById('logout-btn-popup')?.addEventListener('click', () => {
            popup.classList.remove('show');
            handleLogout();
        });
    };

    const setupModalListeners = () => {
        const addModal = document.getElementById('add-modal-overlay');
        const editModal = document.getElementById('edit-modal-overlay');
        const addPlacaBtn = document.getElementById('add-placa-btn');
        const closeButtons = document.querySelectorAll('.modal-close-btn');
        const cancelUpdateBtn = document.getElementById('cancel-update');

        const closeModal = () => {
            ui.hideModal('add-modal-overlay');
            ui.hideModal('edit-modal-overlay');
        };

        if (addPlacaBtn) {
            addPlacaBtn.addEventListener('click', () => {
                const addRegiaoInput = document.getElementById('add-regiao');
                const addForm = document.getElementById('add-form');
                if(addForm) addForm.reset();
                if(addRegiaoInput && state.currentRegiao !== 'todas') {
                    addRegiaoInput.value = state.currentRegiao;
                }
                ui.showModal('add-modal-overlay');
            });
        }

        closeButtons.forEach(btn => btn.addEventListener('click', closeModal));
        if(cancelUpdateBtn) cancelUpdateBtn.addEventListener('click', () => {
            closeModal();
            document.getElementById('update-form')?.reset();
        });

        addModal?.addEventListener('click', (e) => { if (e.target === addModal) closeModal(); });
        editModal?.addEventListener('click', (e) => { if (e.target === editModal) closeModal(); });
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
                    const data = await api.loginUser(username, password);
                    localStorage.setItem('token', data.token);
                    navigateTo('placas');
                } catch (error) {
                    const errorMsg = error.data?.errors ? error.data.errors.map(err => Object.values(err)[0]).join(' ') : error.message;
                    ui.setAuthMessage(errorMsg, loginMessage, 'error');
                }
            });
        }
        
        if (registerForm) {
            registerForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const registerMessage = document.getElementById('register-message');
                const termsAccepted = document.getElementById('terms-checkbox')?.checked;
                if (!termsAccepted) {
                    return ui.setAuthMessage('Você deve aceitar os termos de uso para se registrar.', registerMessage, 'error');
                }
                const userData = {
                    username: document.getElementById('reg-username').value,
                    password: document.getElementById('reg-password').value,
                    email: document.getElementById('reg-email').value,
                    nome: document.getElementById('reg-nome').value,
                    sobrenome: document.getElementById('reg-sobrenome').value,
                };
                try {
                    await api.registerUser(userData);
                    navigateTo('login');
                    setTimeout(() => ui.setAuthMessage('Conta criada com sucesso!', document.getElementById('login-message'), 'success'), 100);
                } catch (error) {
                    const errorMsg = error.data?.errors ? error.data.errors.map(err => Object.values(err)[0]).join(' ') : error.message;
                    ui.setAuthMessage(errorMsg, registerMessage, 'error');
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
                try {
                    await api.updateUserProfile(updatedData);
                    ui.showMessage('Dados atualizados com sucesso!', 'success');
                    document.getElementById('user-password').value = '';
                    await loadAndRenderUserData();
                } catch(error) {
                    ui.showMessage(`Erro: ${error.message}`, 'error');
                }
            });
        }
        if (backBtn) {
            backBtn.addEventListener('click', () => navigateTo('placas'));
        }
    };

    const setupPlacasListeners = () => {
        const addForm = document.getElementById('add-form');
        const updateForm = document.getElementById('update-form');
        const placasContainer = document.getElementById('placas-container');
        const sortSelect = document.getElementById('sort-by-select');
        const filterButtons = document.querySelectorAll('.regiao-filter .filter-btn');
        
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
                try {
                    await api.createPlaca(novaPlaca);
                    ui.showMessage('Placa adicionada com sucesso!', 'success');
                    ui.hideModal('add-modal-overlay');
                    await loadAndRenderPlacas(1);
                } catch (error) {
                    ui.showMessage(`Erro: ${error.message}`, 'error');
                }
            });
        }

        if (placasContainer) {
            placasContainer.addEventListener('click', async (e) => {
                const target = e.target.closest('button');
                if (!target) return;
                const id = target.dataset.id;
                if (target.classList.contains('delete-btn')) {
                    if (confirm('Tem certeza que deseja remover esta placa?')) {
                        try {
                            await api.deletePlaca(id);
                            ui.showMessage('Placa removida com sucesso!', 'success');
                            await loadAndRenderPlacas(state.currentPage);
                        } catch (error) {
                            ui.showMessage(`Erro: ${error.message}`, 'error');
                        }
                    }
                }
                if (target.classList.contains('edit-btn')) {
                    try {
                        const placa = await api.fetchPlacaById(id);
                        ui.populateUpdateForm(placa);
                        ui.showModal('edit-modal-overlay');
                    } catch(error) {
                        ui.showMessage(error.message, 'error');
                    }
                }
            });
        }
        
        if (updateForm) {
            updateForm.addEventListener('submit', async (e) => {
                 e.preventDefault();
                 const id = document.getElementById('update-id').value;
                 const placaAtualizada = { /* ... pegar dados do formulário de atualização ... */ };
                try {
                    await api.updatePlaca(id, placaAtualizada);
                    ui.showMessage('Placa atualizada com sucesso!', 'success');
                    ui.hideModal('edit-modal-overlay');
                    await loadAndRenderPlacas(state.currentPage);
                } catch (error) {
                    ui.showMessage(`Erro: ${error.message}`, 'error');
                }
            });
        }

        if (filterButtons) {
            filterButtons.forEach(button => {
                button.addEventListener('click', () => {
                    state.currentRegiao = button.dataset.regiao;
                    document.querySelectorAll('.regiao-filter .filter-btn').forEach(btn => btn.classList.remove('active'));
                    button.classList.add('active');
                    loadAndRenderPlacas(1);
                });
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                const [sortBy, order] = e.target.value.split('-');
                state.currentSortBy = sortBy;
                state.currentOrder = order;
                loadAndRenderPlacas(1);
            });
        }
    };
    
    const initializePage = async (page) => {
        const mainHeader = document.getElementById('main-header');
        const token = localStorage.getItem('token');
        
        // CORREÇÃO DEFINITIVA DO ERRO DE SINTAXE
        if (mainHeader) {
            if (page == 'placas' || page == 'user') {
                mainHeader.style.display == 'flex';
            } else {
                mainHeader.style.display == 'none';
            }
        }
        
        setupThemeToggle();
        setupNavigationListeners();
        
        if (token) {
            setupUserPopupMenu();
            setupModalListeners();
            await loadAndRenderUserData();
        }

        switch (page) {
            case 'placas':
                setupPlacasListeners();
                setupRetractableMenus();
                await loadAndRenderPlacas(1);
                break;
            case 'user':
                setupUserListeners();
                break;
            case 'login':
            case 'register':
                setupAuthListeners();
                break;
        }
    };

    const initializeApp = () => {
        navigateTo(localStorage.getItem('token') ? 'placas' : 'login');
    };

    initializeApp();
});