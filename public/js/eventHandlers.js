import { navigateTo, loadPlacas, handleLogout } from './router.js';
import * as api from './api.js';
import { showMessage, setAuthMessage, populateEditForm, showSuccessPopup, showErrorPopup, renderRegionFilters } from './ui.js';
import { getState, updateState } from './state.js';

// Esta função pode ser mantida para outros erros de formulário, se necessário
function handleFormError(error, messageElement) {
    if (error.data && error.data.errors) {
        const errorMsg = error.data.errors.map(err => Object.values(err)[0]).join(' ');
        setAuthMessage(errorMsg, messageElement, 'error');
    } else {
        setAuthMessage(error.message || 'Erro desconhecido.', messageElement, 'error');
    }
}

export function initializeEventListeners() {
    document.body.addEventListener('click', async (e) => {
        const target = e.target;
        
        const userMenuTrigger = target.closest('#user-menu-trigger');
        const userPopupMenu = document.getElementById('user-popup-menu');

        if (userMenuTrigger) {
            userPopupMenu?.classList.toggle('show');
        } else if (!target.closest('#user-popup-menu')) {
            userPopupMenu?.classList.remove('show');
        }

        const navLink = target.closest('[data-navigate]');
        if (navLink) {
            e.preventDefault();
            navigateTo(navLink.dataset.navigate);
            userPopupMenu?.classList.remove('show'); 
            return;
        }

        if (target.closest('#logout-button, #logout-btn-popup')) {
            handleLogout();
            return;
        }

        if (target.classList.contains('delete-btn')) {
            const id = target.dataset.id;
            if (confirm('Tem certeza que deseja remover esta placa?')) {
                try {
                    await api.deletePlaca(id);
                    loadPlacas();
                    showSuccessPopup('Placa removida com sucesso!');
                } catch (error) {
                    showErrorPopup(error.message);
                }
            }
        } else if (target.classList.contains('edit-btn')) {
            const id = target.dataset.id;
            try {
                const placa = await api.fetchPlacaById(id);
                
                const { availableRegioes } = getState();
                const updateRegiaoSelect = document.getElementById('update-regiao');
                if (updateRegiaoSelect) {
                    updateRegiaoSelect.innerHTML = '<option value="" disabled>Selecione uma Região</option>';
                    availableRegioes.forEach(regiao => {
                        const option = document.createElement('option');
                        option.value = regiao.id;
                        option.textContent = regiao.nome;
                        if (placa.regiao_id === regiao.id) {
                            option.selected = true;
                        }
                        updateRegiaoSelect.appendChild(option);
                    });
                }

                populateEditForm(placa);
            } catch(error) {
                showErrorPopup(error.message);
            }
        }
        
        const filterBtn = target.closest('#regiao-filter-container .filter-btn');
        if (filterBtn) {
            const selectedRegiaoId = filterBtn.dataset.regiao;
            const { availableRegioes } = getState();
            updateState({ currentRegiao: selectedRegiaoId, currentPage: 1 });
            renderRegionFilters(availableRegioes, selectedRegiaoId);
            loadPlacas();
        }

        if (target.closest('#add-placa-btn')) {
            const addModal = document.getElementById('add-modal-overlay');
            const addForm = document.getElementById('add-form');
            if (addForm) addForm.reset();

            const { availableRegioes } = getState();
            const addRegiaoSelect = document.getElementById('add-regiao');
            if (addRegiaoSelect) {
                addRegiaoSelect.innerHTML = '<option value="" disabled selected>Selecione uma Região</option>'; 
                availableRegioes.forEach(regiao => {
                    const option = document.createElement('option');
                    option.value = regiao.id;
                    option.textContent = regiao.nome;
                    addRegiaoSelect.appendChild(option);
                });
            }

            if (addModal) addModal.classList.add('show');
        }

        if (target.closest('.modal-close-btn, #cancel-update, #success-popup-ok-btn, #error-popup-ok-btn')) {
            const modalToClose = target.closest('.modal-overlay');
            if (modalToClose) {
                modalToClose.classList.remove('show');
            }
        }
        
        if (target.classList.contains('modal-overlay')) {
            target.classList.remove('show');
        }
    });

    document.body.addEventListener('submit', async (e) => {
        const form = e.target;
        e.preventDefault();
        
        if (form.id === 'login-form') {
            const username = form.username.value;
            const password = form.password.value;
            try {
                const data = await api.loginUser(username, password);
                localStorage.setItem('token', data.token);
                navigateTo('placas');
            } catch (error) {
                showErrorPopup(error.message);
            }
        }

        if (form.id === 'register-form') {
            const formData = new FormData(form);
            const userData = Object.fromEntries(formData.entries());

            if (!userData.terms) {
                showErrorPopup('Você deve aceitar os termos de uso para se registrar.');
                return;
            }

            try {
                await api.registerUser(userData);
                navigateTo('login');
                setTimeout(() => {
                    showSuccessPopup('Conta criada com sucesso! Faça login para continuar.');
                }, 100);
            } catch (error) {
                showErrorPopup(error.message);
            }
        }

        if (form.id === 'add-form' || form.id === 'update-form') {
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());

            data.regiao_id = data.regiao;
            delete data.regiao;

            try {
                if (form.id === 'add-form') {
                    await api.addPlaca(data);
                    showSuccessPopup('Placa adicionada com sucesso!');
                } else {
                    const id = data.id;
                    delete data.id;
                    await api.updatePlaca(id, data);
                    showSuccessPopup('Placa atualizada com sucesso!');
                }
                form.closest('.modal-overlay')?.classList.remove('show');
                loadPlacas();
            } catch (error) {
                showErrorPopup(error.message);
            }
        }

        if (form.id === 'update-user-form') {
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());

            if (!data.password) {
                delete data.password;
            }

            try {
                await api.updateUserData(data);
                showSuccessPopup('Perfil atualizado com sucesso!');
                form.querySelector('#user-password').value = ''; 
            } catch (error) {
                showErrorPopup(error.message);
            }
        }
    });

    document.body.addEventListener('change', (e) => {
        if (e.target.id === 'sort-by-select') {
            const [sortBy, order] = e.target.value.split('-');
            updateState({ currentSortBy: sortBy, currentOrder: order, currentPage: 1 });
            loadPlacas();
        }
    });
}