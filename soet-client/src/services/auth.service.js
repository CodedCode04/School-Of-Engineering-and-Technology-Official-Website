/**
 * auth.service.js
 * Auth-related API calls.
 * `api` is the authenticated Axios instance from AuthContext (useAuth().api).
 */

/**
 * Fetch current session user (called on app boot via cookie).
 * @param {import('axios').AxiosInstance} api
 */
export const getMe = (api) => api.get('/auth/me');

/**
 * Login with email + password.
 * @param {import('axios').AxiosInstance} api
 * @param {{ email: string, password: string }} credentials
 */
export const login = (api, credentials) => api.post('/auth/login', credentials);

/**
 * Register a new user.
 * @param {import('axios').AxiosInstance} api
 * @param {{ name: string, email: string, password: string, role: string, branch?: string }} userData
 */
export const register = (api, userData) => api.post('/auth/register', userData);

/**
 * Logout — clears httpOnly cookies on server.
 * @param {import('axios').AxiosInstance} api
 */
export const logout = (api) => api.post('/auth/logout');
