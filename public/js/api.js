import { API_BASE_URL } from './config.js';
import { handleLogout } from './router.js';

async function request(endpoint, options = {}, isPublic = false) {
    const token = localStorage.getItem('token');
    const config = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(!isPublic && token && { 'Authorization': `Bearer ${token}` }),
            ...options.headers,
        },
    };

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

        if (response.status === 401 && !isPublic) {
            handleLogout();
            throw new Error('Sessão expirada. Faça login novamente.');
        }

        // --- CORREÇÃO APLICADA AQUI ---
        // Se a resposta for 204 (No Content), a operação foi um sucesso.
        // Retornamos imediatamente para evitar a tentativa de ler um JSON que não existe.
        if (response.status === 204) {
            return; 
        }

        // Esta linha só será executada se a resposta tiver conteúdo
        const data = await response.json();

        if (!response.ok) {
            const error = new Error(data.message || 'Ocorreu um erro na requisição.');
            error.data = data;
            throw error;
        }

        return data;
    } catch (error) {
        // Se o erro for de JSON.parse, é porque a API pode ter retornado HTML (um erro não-JSON)
        if (error instanceof SyntaxError) {
             console.error(`API Error on ${endpoint}: A resposta não era um JSON válido.`, error);
             throw new Error('Ocorreu um erro de comunicação com o servidor.');
        }
        console.error(`API Error on ${endpoint}:`, error);
        throw error;
    }
}

// Funções específicas da API (sem alterações)
export const loginUser = (username, password) => request('/auth/login', { 
    method: 'POST', 
    body: JSON.stringify({ username, password }) 
}, true);

export const registerUser = (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }, true);

export const fetchRegioes = () => request('/regioes');
export const fetchPlacas = (params) => request(`/placas?${params.toString()}`);
export const fetchPlacaById = (id) => request(`/placas/${id}`);
export const addPlaca = (data) => request('/placas', { method: 'POST', body: JSON.stringify(data) });
export const updatePlaca = (id, data) => request(`/placas/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deletePlaca = (id) => request(`/placas/${id}`, { method: 'DELETE' });

export const fetchUserData = () => request('/user/me');
export const updateUserData = (data) => request('/user/me', { method: 'PUT', body: JSON.stringify(data) });
