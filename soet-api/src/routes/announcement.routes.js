import express from 'express';
import multer from 'multer';
import { httpError } from '../utils/http-error.js';
import {
    getAnnouncements,
    getAnnouncementById,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement
} from '../controllers/announcement.controller.js';
import { authenticate, authorize, optionalAuth, requireApproved } from '../middleware/auth.js';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const DOCUMENT_TYPES = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const router = express.Router();

// Use memory storage — files are buffered in memory and uploaded to Supabase by the controller.
// At most 60 MB per request, so a few uploads at once cannot exhaust the server.
const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: (req, file, cb) => {
        const allowed = file.fieldname === 'coverImage' ? IMAGE_TYPES : [...IMAGE_TYPES, ...DOCUMENT_TYPES];
        if (allowed.includes(file.mimetype)) return cb(null, true);
        return cb(httpError(400, 'Attach images, PDF or Word documents only'), false);
    },
    limits: { fileSize: 10 * 1024 * 1024, files: 6 }
});

const uploadFields = upload.fields([
    { name: 'coverImage', maxCount: 1 },
    { name: 'attachments', maxCount: 5 }
]);

// ── Public routes ─────────────────────────────────────────────────────────────
router.get('/', optionalAuth, getAnnouncements);
router.get('/:id', optionalAuth, getAnnouncementById);

// ── Protected routes (Admin, HOD, TPO) ───────────────────────────────────────
router.use(authenticate, requireApproved, authorize('admin', 'hod', 'tpo'));

router.post('/', uploadFields, createAnnouncement);
router.put('/:id', uploadFields, updateAnnouncement);
router.delete('/:id', deleteAnnouncement);

export default router;
