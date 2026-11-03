/**
 * announcement.service.js
 * All announcement-related API calls.
 *
 * Public pages (no auth) should use `publicApi` from './api.js'.
 * Dashboard pages (authenticated) should pass `api` from useAuth().
 */
import { publicApi } from './api.js';

// ── Public (no auth) ─────────────────────────────────────────────────────────

/**
 * Fetch public/active announcements.
 * @param {{ category?: string, search?: string }} [params]
 */
export const getAnnouncements = (params = {}) =>
    publicApi.get('/announcements', { params });

/**
 * Fetch a single announcement by ID.
 * @param {string} id
 */
export const getAnnouncementById = (id) =>
    publicApi.get(`/announcements/${id}`);

// ── Authenticated (admin, hod, tpo) ──────────────────────────────────────────

/**
 * Fetch all announcements including drafts (requires auth).
 * @param {import('axios').AxiosInstance} api
 * @param {{ all?: boolean }} [params]
 */
export const getAllAnnouncements = (api, params = { all: true }) =>
    api.get('/announcements', { params });

/**
 * Create an announcement with optional file attachments.
 * @param {import('axios').AxiosInstance} api
 * @param {FormData} formData — must include at minimum: title, content
 */
export const createAnnouncement = (api, formData) =>
    api.post('/announcements', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });

/**
 * Update an existing announcement.
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 * @param {FormData} formData
 */
export const updateAnnouncement = (api, id, formData) =>
    api.put(`/announcements/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });

/**
 * Delete an announcement.
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 */
export const deleteAnnouncement = (api, id) =>
    api.delete(`/announcements/${id}`);
