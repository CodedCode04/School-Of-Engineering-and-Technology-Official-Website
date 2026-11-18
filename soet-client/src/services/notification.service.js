/**
 * notification.service.js
 * All notification-related API calls.
 *
 * Pass `api` from useAuth() for all calls (all endpoints require authentication).
 */

/**
 * Fetch notifications for the current user (paginated, filterable).
 * @param {import('axios').AxiosInstance} api
 * @param {{ unread?: boolean, page?: number, limit?: number }} [params]
 */
export const getNotifications = (api, params = {}) =>
    api.get('/notifications', { params });

/**
 * Mark a single notification as read.
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 */
export const markRead = (api, id) =>
    api.put(`/notifications/${id}/read`);

/**
 * Mark all notifications as read.
 * @param {import('axios').AxiosInstance} api
 */
export const markAllRead = (api) =>
    api.put('/notifications/read-all');

/**
 * Send / create a new notification (admin, hod, tpo only).
 * @param {import('axios').AxiosInstance} api
 * @param {{ title: string, message: string, type: string, target: object, attachments?: string[] }} data
 */
export const sendNotification = (api, data) =>
    api.post('/notifications', data);

/**
 * Edit an existing notification (sender or admin only).
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 * @param {{ title?: string, message?: string }} data
 */
export const editNotification = (api, id, data) =>
    api.put(`/notifications/${id}`, data);

/**
 * Delete a notification (sender or admin only).
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 */
export const deleteNotification = (api, id) =>
    api.delete(`/notifications/${id}`);

/**
 * Fetch notifications sent by the current user.
 * @param {import('axios').AxiosInstance} api
 */
export const getSentNotifications = (api) =>
    api.get('/notifications/sent');
