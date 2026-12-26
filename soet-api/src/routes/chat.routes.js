import express from 'express';
import multer from 'multer';
import { httpError } from '../utils/http-error.js';
import { authenticate, requireApproved } from '../middleware/auth.js';
import { getRooms, getMessages, sendMessage, deleteMessage } from '../controllers/chat.controller.js';
import { uploadFile } from '../services/supabase.service.js';

const router = express.Router();

// Allowed MIME types for chat attachments
const ALLOWED_CHAT_MIME = [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const chatFileFilter = (req, file, cb) => {
    if (ALLOWED_CHAT_MIME.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(httpError(400, 'Invalid file type. Allowed: images, PDF, Word documents.'), false);
    }
};

// Memory storage — file goes to Supabase, not local disk
const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: chatFileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10 MB
});

// ── Routes ────────────────────────────────────────────────────────────────────
router.use(authenticate, requireApproved);

router.get('/rooms', getRooms);
router.get('/rooms/:roomId/messages', getMessages);
router.post('/rooms/:roomId/messages', sendMessage);
router.delete('/messages/:messageId', deleteMessage);

// File attachment upload — uploads to Supabase, returns public URL
router.post('/upload', upload.single('attachment'), async (req, res, next) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

        const { publicUrl, storageKey } = await uploadFile({
            buffer: req.file.buffer,
            mimetype: req.file.mimetype,
            originalname: req.file.originalname,
            folder: 'chat'
        });

        res.json({ url: publicUrl, key: storageKey });
    } catch (error) {
        next(error);
    }
});

export default router;
