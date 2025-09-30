// public/js/api.js
const apiBaseUrl = 'http://localhost:3000';

const fetchAuth = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    const response = await fetch(`${apiBaseUrl}${endpoint}`, { ...options, headers });
    if (response.status === 401) {
        window.dispatchEvent(new CustomEvent('unauthorized'));
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const error = new Error(data.message || 'Ocorreu um erro na requisição.');
        error.data = data;
        error.status = response.status;
        throw error;
    }
    return data;
};

export const loginUser = (username, password) => fetchAuth('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
export const registerUser = (userData) => fetchAuth('/auth/register', { method: 'POST', body: JSON.stringify(userData) });
export const fetchPlacas = (page, limit, sortBy, order, regiao) => {
    let endpoint = `/placas?page=${page}&limit=${limit}&sortBy=${sortBy}&order=${order}`;
    if (regiao && regiao !== 'todas') {
        endpoint += `&regiao=${regiao}`;
    }
    return fetchAuth(endpoint);
};
export const fetchUserData = () => fetchAuth('/user/me');
export const updateUserProfile = (updatedData) => fetchAuth('/user/me', { method: 'PUT', body: JSON.stringify(updatedData) });
export const createPlaca = (placaData) => fetchAuth('/placas', { method: 'POST', body: JSON.stringify(placaData) });
export const updatePlaca = (id, placaData) => fetchAuth(`/placas/${id}`, { method: 'PUT', body: JSON.stringify(placaData) });
export const deletePlaca = (id) => fetchAuth(`/placas/${id}`, { method: 'DELETE' });
export const fetchPlacaById = (id) => fetchAuth(`/placas/${id}`);