/**
 * admin.service.js
 * Admin-scoped API calls (user management, branch management, etc.)
 *
 * All endpoints require admin authentication — pass `api` from useAuth().
 */

// ── User Management ───────────────────────────────────────────────────────────

/**
 * Fetch users, optionally filtered by role.
 * @param {import('axios').AxiosInstance} api
 * @param {{ role?: string, status?: string }} [params]
 */
export const getUsers = (api, params = {}) =>
    api.get('/admin/users', { params });

/**
 * Update a user's status (approved | blocked | pending).
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 * @param {'approved' | 'blocked' | 'pending'} status
 */
export const updateUserStatus = (api, id, status) =>
    api.put(`/admin/users/${id}/status`, { status });

/**
 * Update a user's chat block setting.
 * @param {import('axios').AxiosInstance} api
 * @param {string} userId
 * @param {{ blocked: boolean, reason?: string, until?: string | null }} blockData
 */
export const updateChatBlock = (api, userId, blockData) =>
    api.put(`/admin/users/${userId}/chat-block`, blockData);

/**
 * Delete a user.
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 */
export const deleteUser = (api, id) =>
    api.delete(`/admin/users/${id}`);

/**
 * Give a user a temporary password. Resolves to { temporaryPassword }.
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 */
export const resetPassword = (api, id) =>
    api.post(`/admin/users/${id}/reset-password`);

/**
 * Let someone in who cannot get the confirmation email.
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 */
export const waiveEmail = (api, id) =>
    api.post(`/admin/users/${id}/waive-email`);

/**
 * Create a TPO account.
 * @param {import('axios').AxiosInstance} api
 * @param {{ name: string, email: string, password: string }} data
 */
export const createTPO = (api, data) =>
    api.post('/admin/users/tpo', data);

// ── Branch Management ─────────────────────────────────────────────────────────

/**
 * Fetch all branches (public — no auth needed; uses publicApi or authenticated api).
 * @param {import('axios').AxiosInstance} api
 */
export const getBranches = (api) => api.get('/branches');

/**
 * Create a new branch (admin only).
 * @param {import('axios').AxiosInstance} api
 * @param {{ name: string, code: string }} data
 */
export const createBranch = (api, data) =>
    api.post('/admin/branches', data);

/**
 * Update a branch (admin only).
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 * @param {{ name?: string, code?: string }} data
 */
export const updateBranch = (api, id, data) =>
    api.put(`/admin/branches/${id}`, data);

/**
 * Delete a branch (admin only).
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 */
export const deleteBranch = (api, id) =>
    api.delete(`/admin/branches/${id}`);
