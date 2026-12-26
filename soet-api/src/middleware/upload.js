/**
 * upload.js
 * Multer middleware for profile photo uploads.
 * Uses memoryStorage — files are streamed to Supabase by the controller,
 * never written to local disk (safe for Render's ephemeral filesystem).
 */
import multer from 'multer';
import { httpError } from '../utils/http-error.js';

const imageFilter = (req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(httpError(400, 'Invalid file type. Only JPG, PNG, GIF, and WebP are allowed.'), false);
    }
};

export const uploadProfilePhoto = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
    fileFilter: imageFilter
});
