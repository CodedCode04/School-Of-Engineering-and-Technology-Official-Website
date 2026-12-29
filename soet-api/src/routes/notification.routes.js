import express from 'express';
import { authenticate, authorize, requireApproved } from '../middleware/auth.js';
import {
    createNotification,
    getNotifications,
    markRead,
    markAllRead,
    getSentNotifications,
    editNotification,
    deleteNotification
} from '../controllers/notification.controller.js';
import { validate } from '../middleware/validate.js';
import { notificationEditSchema, notificationSchema } from '../utils/validators.js';

const router = express.Router();

router.use(authenticate);

const canSend = [requireApproved, authorize('admin', 'hod', 'tpo')];

router.post('/', canSend, validate(notificationSchema), createNotification);
router.get('/', getNotifications);
router.get('/sent', canSend, getSentNotifications);
router.put('/read-all', markAllRead);
router.put('/:id/read', markRead);
router.put('/:id', canSend, validate(notificationEditSchema), editNotification);
router.delete('/:id', canSend, deleteNotification);

export default router;
