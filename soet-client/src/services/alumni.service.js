/**
 * alumni.service.js
 * All alumni-related API calls.
 *
 * Pass `api` from useAuth() for authenticated calls.
 * GET /alumni/stories is semi-public (optionalAuth) — it works with or without auth.
 */

// ── Profile ───────────────────────────────────────────────────────────────────

/**
 * Fetch the current alumni's profile.
 * @param {import('axios').AxiosInstance} api
 */
export const getAlumniProfile = (api) => api.get('/alumni/profile');

/**
 * Submit / update alumni profile (with optional photo upload).
 * @param {import('axios').AxiosInstance} api
 * @param {FormData} formData
 */
export const submitAlumniProfile = (api, formData) =>
    api.post('/alumni/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });

// ── Directory ─────────────────────────────────────────────────────────────────

/**
 * Fetch alumni directory with optional filters.
 * @param {import('axios').AxiosInstance} api
 * @param {{ branch?: string, graduationYear?: string, search?: string }} [params]
 */
export const getAlumniDirectory = (api, params = {}) =>
    api.get('/alumni/directory', { params });

// ── Job Referrals ─────────────────────────────────────────────────────────────

/**
 * Fetch job referrals.
 * @param {import('axios').AxiosInstance} api
 */
export const getJobReferrals = (api) => api.get('/alumni/jobs');

/**
 * Post a new job referral (alumni only).
 * @param {import('axios').AxiosInstance} api
 * @param {{ title: string, company: string, description: string, applyLink?: string }} data
 */
export const createJobReferral = (api, data) => api.post('/alumni/jobs', data);

// ── Mentorship ────────────────────────────────────────────────────────────────

/**
 * Fetch mentorship requests.
 * @param {import('axios').AxiosInstance} api
 */
export const getMentorshipRequests = (api) => api.get('/alumni/mentorship');

/**
 * Create a mentorship request (student only).
 * @param {import('axios').AxiosInstance} api
 * @param {{ alumniId: string, message: string }} data
 */
export const createMentorshipRequest = (api, data) =>
    api.post('/alumni/mentorship', data);

/**
 * Accept or reject a mentorship request (alumni only).
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 * @param {'accepted' | 'rejected'} status
 */
export const updateMentorshipRequest = (api, id, status) =>
    api.put(`/alumni/mentorship/${id}`, { status });

// ── Success Stories ───────────────────────────────────────────────────────────

/**
 * Fetch success stories. Public route — admin token (if present) reveals pending stories.
 * @param {import('axios').AxiosInstance} api
 */
export const getSuccessStories = (api) => api.get('/alumni/stories');

/**
 * Submit a success story for admin approval (alumni only).
 * @param {import('axios').AxiosInstance} api
 * @param {{ title: string, body: string }} data
 */
export const createSuccessStory = (api, data) =>
    api.post('/alumni/stories', data);

/**
 * Update a story's approval status (admin only).
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 * @param {'published' | 'rejected'} status
 */
export const updateStoryStatus = (api, id, status) =>
    api.put(`/alumni/stories/${id}/status`, { status });
