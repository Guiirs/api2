// js/state.js
const state = {
    currentPage: 1,
    currentRegiao: 'todas',
    currentSortBy: 'id',
    currentOrder: 'desc',
    availableRegioes: [], // <-- Adicione esta linha

};

export function getState() {
    // Retorna uma cópia para proteger o estado original de mutações diretas
    return { ...state };
}

export function updateState(newState) {
    // Mescla o novo estado ao estado existente
    Object.assign(state, newState);
}

