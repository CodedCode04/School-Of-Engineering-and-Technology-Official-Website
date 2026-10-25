/**
 * upload.controller.js
 * Generic file upload endpoint — receives a file via multer memoryStorage,
 * uploads to Supabase Storage, and returns the public URL + storageKey.
 */
import { uploadFile } from '../services/supabase.service.js';

export const uploadSingle = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file provided' });
        }

        const folder = req.body.folder || 'general';

        const { publicUrl, storageKey } = await uploadFile({
            buffer: req.file.buffer,
            mimetype: req.file.mimetype,
            originalname: req.file.originalname,
            folder
        });

        res.json({ url: publicUrl, key: storageKey });
    } catch (error) {
        next(error);
    }
};
