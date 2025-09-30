// js/main.js
import { initializeApp } from './router.js';
import { initializeEventListeners } from './eventHandlers.js';

// Espera o DOM carregar para começar a aplicação
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    initializeEventListeners();
});