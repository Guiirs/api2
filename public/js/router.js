import { ITEMS_PER_PAGE } from './config.js';
import { getState, updateState } from './state.js';
import * as api from './api.js';
import { 
    renderPlacas, 
    renderPaginationControls, 
    populateUserUI, 
    populateUserForm, 
    showMessage, 
    setAuthMessage,
    renderRegionFilters 
} from './ui.js';

const contentContainer = document.getElementById('content-container');

async function loadSectionHTML(page) {
    try {
        const response = await fetch(`html/${page}.html`);
        if (!response.ok) throw new Error('Página não encontrada.');
        contentContainer.innerHTML = await response.text();
        return true;
    } catch (error) {
        console.error(`Erro ao carregar html/${page}.html:`, error);
        contentContainer.innerHTML = '<h2>Erro ao carregar o conteúdo.</h2>';
        return false;
    }
}

export async function loadPlacas() {
    const state = getState();
    const params = new URLSearchParams({
        page: state.currentPage,
        limit: ITEMS_PER_PAGE,
        sortBy: state.currentSortBy,
        order: state.currentOrder,
    });
    // CORRIGIDO: Agora envia 'regiao_id' para a API, que é o formato correto
    if (state.currentRegiao && state.currentRegiao !== 'todas') {
        params.append('regiao_id', state.currentRegiao);
    }

    try {
        const result = await api.fetchPlacas(params);
        renderPlacas(result.data);
        renderPaginationControls(result.pagination, (newPage) => {
            updateState({ currentPage: newPage });
            loadPlacas();
        });
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

async function initializePage(page) {
    const token = localStorage.getItem('token');
    const mainHeader = document.getElementById('main-header');

    if (token) {
        mainHeader?.style.setProperty('display', 'flex');
        try {
            // Busca as regiões da API e salva no estado da aplicação
            const regioes = await api.fetchRegioes();
            updateState({ availableRegioes: regioes });

            const userData = await api.fetchUserData();
            populateUserUI(userData);
        } catch (error) { 
            // O erro já é tratado e logado dentro da função 'request' em api.js
        }
    } else {
        mainHeader?.style.setProperty('display', 'none');
    }

    switch (page) {
        case 'placas':
            // CORRIGIDO: Usa a lista de regiões do estado (vinda da API)
            const { availableRegioes, currentRegiao } = getState();
            renderRegionFilters(availableRegioes, currentRegiao);
            await loadPlacas();
            break;
        case 'user':
            try {
                const userData = await api.fetchUserData();
                populateUserForm(userData);
            } catch (error) {
                showMessage(error.message, 'error');
            }
            break;
    }
}

export async function navigateTo(page) {
    if (await loadSectionHTML(page)) {
        await initializePage(page);
    }
}

export function initializeApp() {
    const token = localStorage.getItem('token');
    navigateTo(token ? 'placas' : 'login');
}

export function handleLogout() {
    localStorage.removeItem('token');
    navigateTo('login');
    setTimeout(() => {
        const loginMessage = document.getElementById('login-message');
        if (loginMessage) setAuthMessage('Você foi desconectado com sucesso.', loginMessage, 'success');
    }, 100);
}

