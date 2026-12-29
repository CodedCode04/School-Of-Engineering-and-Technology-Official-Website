/**
 * supabase.service.js
 * Supabase Storage helper — backend-side only (uses service role key).
 *
 * REQUIRED ENV VARS:
 *   SUPABASE_URL              – e.g. https://xxxx.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY – Secret service-role key (never expose to client)
 *   SUPABASE_BUCKET           – Storage bucket name (e.g. "soet-assets")
 */
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import path from 'path';
import { assertFileContent } from '../utils/file-type.js';
import { httpError } from '../utils/http-error.js';

export const BUCKET = process.env.SUPABASE_BUCKET || 'soet-assets';
let supabaseClient;

export const getSupabaseClient = () => {
    if (supabaseClient) {
        return supabaseClient;
    }

    const url = process.env.SUPABASE_URL?.trim();
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

    if (!url || !serviceRoleKey) {
        throw new Error(
            'Supabase Storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before using file storage.'
        );
    }

    supabaseClient = createClient(url, serviceRoleKey);
    return supabaseClient;
};

// Allowed MIME types for security
const ALLOWED_MIME_TYPES = new Set([
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
]);

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

/**
 * Upload a file buffer (from multer memoryStorage) to Supabase Storage.
 *
 * @param {object} options
 * @param {Buffer}  options.buffer      – File content (req.file.buffer)
 * @param {string}  options.mimetype    – e.g. 'application/pdf'
 * @param {string}  options.originalname – Original filename (for extension)
 * @param {string}  options.folder      – Bucket sub-folder: 'syllabus' | 'announcements' | 'alumni' | 'chat'
 * @returns {Promise<{ publicUrl: string, storageKey: string }>}
 */
export const uploadFile = async ({ buffer, mimetype, originalname, folder = 'general', bucket = BUCKET }) => {
    if (!ALLOWED_MIME_TYPES.has(mimetype)) {
        throw httpError(400, `File type "${mimetype}" is not allowed`);
    }
    if (buffer.byteLength > MAX_FILE_SIZE) {
        throw httpError(413, 'File exceeds the 20 MB size limit');
    }

    assertFileContent({ buffer, mimetype });

    const ext = path.extname(originalname).toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
    const year = new Date().getFullYear();
    const storageKey = `${folder}/${year}/${crypto.randomUUID()}.${ext}`;

    const supabase = getSupabaseClient();
    const { error } = await supabase.storage
        .from(bucket)
        .upload(storageKey, buffer, {
            contentType: mimetype,
            upsert: false
        });

    if (error) {
        throw new Error(`Supabase upload failed: ${error.message}`);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(storageKey);
    return { publicUrl: data.publicUrl, storageKey };
};

/**
 * Delete a file from Supabase Storage by its storage key.
 * Silently ignores errors so callers can fire-and-forget.
 *
 * @param {string} storageKey
 */
export const deleteFile = async (storageKey, bucket = BUCKET) => {
    if (!storageKey) return;
    const supabase = getSupabaseClient();
    const { error } = await supabase.storage.from(bucket).remove([storageKey]);
    if (error) {
        console.error(`Supabase cleanup failed for ${storageKey}:`, error.message);
    }
};

/**
 * Build the public URL for an existing storage key.
 *
 * @param {string} storageKey
 * @returns {string}
 */
export const getPublicUrl = (storageKey) => {
    if (!storageKey) return null;
    const supabase = getSupabaseClient();
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(storageKey);
    return data.publicUrl;
};
