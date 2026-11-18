/**
 * upload.service.js
 * Frontend file upload helper.
 *
 * With the Supabase migration, the backend handles all file uploads:
 *   Frontend → multipart/form-data → Backend (multer) → Supabase Storage → public URL
 *
 * This service provides a generic upload helper for pages that need
 * standalone file uploads (e.g., chat attachments).
 */

/**
 * Upload a single file via the admin upload endpoint.
 * Returns the public Supabase URL and storage key.
 *
 * @param {import('axios').AxiosInstance} api — authenticated Axios instance from useAuth()
 * @param {File} file — the File object from an <input type="file">
 * @param {string} [folder='general'] — bucket sub-folder: 'syllabus' | 'announcements' | 'alumni' | 'chat' | 'general'
 * @returns {Promise<{ url: string, key: string }>}
 */
export const uploadFile = async (api, file, folder = 'general') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const { data } = await api.post('/admin/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });

    return data; // { url, key }
};
