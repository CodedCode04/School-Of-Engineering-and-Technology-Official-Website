/**
 * syllabus.service.js
 * All syllabus-related API calls (authenticated).
 *
 * All endpoints require authentication — pass `api` from useAuth().
 */

/**
 * Fetch syllabus records, optionally filtered by branch and semester.
 * @param {import('axios').AxiosInstance} api
 * @param {{ branch?: string, semester?: number, subjectCode?: string }} [params]
 */
export const getSyllabi = (api, params = {}) =>
    api.get('/syllabus', { params });

/**
 * Upload a new syllabus subject (PDF + metadata via multipart/form-data).
 * @param {import('axios').AxiosInstance} api
 * @param {FormData} formData — must include: branch, semester, subjectName, subjectCode, file
 */
export const createSyllabus = (api, formData) =>
    api.post('/syllabus', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });

/**
 * Update an existing syllabus entry.
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 * @param {FormData} formData — file is optional when updating
 */
export const updateSyllabus = (api, id, formData) =>
    api.put(`/syllabus/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });

/**
 * Delete a syllabus entry.
 * @param {import('axios').AxiosInstance} api
 * @param {string} id
 */
export const deleteSyllabus = (api, id) =>
    api.delete(`/syllabus/${id}`);
