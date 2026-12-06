/**
 * api.js
 * Central export of the shared Axios instance from AuthContext.
 *
 * Because AuthContext already creates the singleton `apiInstance` with
 * withCredentials + Bearer-token interceptors, all service files should
 * receive `api` as a parameter rather than importing Axios directly.
 * This file re-exports a raw axios instance for use in pages that are
 * NOT inside the auth context (e.g. public Announcements page).
 */
import axios from 'axios';

/**
 * publicApi — unauthenticated calls to the backend.
 * Uses Vite proxy in dev (/api → localhost:5000/api) and
 * VITE_API_BASE_URL + '/api' in production.
 */
const API_ORIGIN = import.meta.env.DEV
    ? ''
    : import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '');
const BASE = API_ORIGIN ? `${API_ORIGIN}/api` : '/api';

export const publicApi = axios.create({
    baseURL: BASE,
    withCredentials: false
});

export default publicApi;
