import express from 'express';
import multer from 'multer';
import {
    getAnnouncements,
    getAnnouncementById,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement
} from '../controllers/announcement.controller.js';
import { authenticate, authorize, optionalAuth, requireApproved } from '../middleware/auth.js';

const router = express.Router();

// Use memory storage — files are buffered in memory and uploaded to Supabase by the controller.
// No local disk writes at all (safe for ephemeral filesystems like Render).
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 20 * 1024 * 1024 } // 20 MB per file
});

const uploadFields = upload.fields([
    { name: 'coverImage', maxCount: 1 },
    { name: 'attachments', maxCount: 10 }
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
