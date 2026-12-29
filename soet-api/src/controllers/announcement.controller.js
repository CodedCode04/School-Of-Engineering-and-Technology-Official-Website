import Announcement from '../models/Announcement.js';
import sanitizeHtml from 'sanitize-html';
import { uploadFile, deleteFile } from '../services/supabase.service.js';
import { escapeRegex, getPagination } from '../utils/pagination.js';
import { createAuditLog } from '../utils/audit.js';

const isStaff = (user) => user?.role === 'admin' ||
    (['hod', 'tpo'].includes(user?.role) && user.status === 'approved');

const isPublic = (item, now = new Date()) => item.status === 'published' &&
    item.publishAt <= now && (!item.expiresAt || item.expiresAt > now);

// Dates from a date picker have no time. A notice stays up through its last day in India.
const parseExpiry = (value) => {
    if (!value) return null;
    return new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T23:59:59.999+05:30` : value);
};

/** Returns why this person may not change an announcement, or null. */
const editError = (user, announcement) => {
    if (user.role === 'tpo' && announcement.category !== 'Placement') return 'TPO can only manage Placement announcements';
    if (user.role === 'hod' && !announcement.createdBy.equals(user._id)) return 'You can change only the announcements you created';
    return null;
};

const summarize = ({ title, category, branch, status }) => ({ title, category, branch, status });

const EDITABLE_FIELDS = ['title', 'category', 'branch', 'status', 'publishAt'];

// Sanitize HTML options
const sanitizeOptions = {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span']),
    allowedAttributes: {
        ...sanitizeHtml.defaults.allowedAttributes,
        'img': ['src', 'alt', 'width', 'height', 'style'],
        'span': ['style']
    }
};

export const getAnnouncements = async (req, res, next) => {
    try {
        const { category, branch, search, all } = req.query;
        const { page, limit, skip } = getPagination(req.query, 10);

        let query = {};
        // Drafts, scheduled and expired notices are for staff only.
        if (all !== 'true' || !isStaff(req.user)) {
            query.status = 'published';
            query.$or = [
                { expiresAt: { $exists: false } },
                { expiresAt: { $eq: null } },
                { expiresAt: { $gt: new Date() } }
            ];
            query.publishAt = { $lte: new Date() };
        }

        if (category) query.category = category;
        if (branch) query.branch = branch;
        if (search) query.title = { $regex: escapeRegex(search), $options: 'i' };

        const announcements = await Announcement.find(query)
            .populate('createdBy', 'name role')
            .sort({ isImportant: -1, publishAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Announcement.countDocuments(query);

        res.json({
            data: announcements,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        next(error);
    }
};

export const getAnnouncementById = async (req, res, next) => {
    try {
        const announcement = await Announcement.findById(req.params.id)
            .populate('createdBy', 'name role');
        if (!announcement || (!isPublic(announcement) && !isStaff(req.user))) {
            return res.status(404).json({ error: 'Announcement not found' });
        }
        res.json(announcement);
    } catch (error) {
        next(error);
    }
};

export const createAnnouncement = async (req, res, next) => {
    try {
        const { title, body, category, branch, isImportant, status, publishAt, expiresAt } = req.body;

        if (req.user.role === 'tpo' && category !== 'Placement') {
            return res.status(403).json({ error: 'TPO can only create Placement announcements' });
        }

        if (!title?.trim() || !body?.trim()) {
            return res.status(400).json({ error: 'Title and content are required' });
        }

        // Upload cover image to Supabase
        let coverImage = null;
        let coverImageKey = null;
        if (req.files?.coverImage?.[0]) {
            const f = req.files.coverImage[0];
            const result = await uploadFile({
                buffer: f.buffer,
                mimetype: f.mimetype,
                originalname: f.originalname,
                folder: 'announcements'
            });
            coverImage = result.publicUrl;
            coverImageKey = result.storageKey;
        }

        // Upload attachments to Supabase
        let attachments = [];
        if (req.files?.attachments?.length) {
            for (const f of req.files.attachments) {
                const result = await uploadFile({
                    buffer: f.buffer,
                    mimetype: f.mimetype,
                    originalname: f.originalname,
                    folder: 'announcements'
                });
                attachments.push({
                    url: result.publicUrl,
                    name: f.originalname,
                    storageKey: result.storageKey
                });
            }
        }

        const sanitizedBody = sanitizeHtml(body, sanitizeOptions);

        const announcement = new Announcement({
            title,
            body: sanitizedBody,
            coverImage,
            coverImageKey,
            attachments,
            category: category || 'General',
            branch: branch || 'All',
            isImportant: isImportant === 'true' || isImportant === true,
            status: status || 'published',
            publishAt: publishAt ? new Date(publishAt) : new Date(),
            expiresAt: parseExpiry(expiresAt),
            createdBy: req.user._id
        });

        await announcement.save();
        await createAuditLog(req.user._id, 'CREATE', 'Announcement', announcement._id, null, summarize(announcement));
        res.status(201).json(announcement);
    } catch (error) {
        next(error);
    }
};

export const updateAnnouncement = async (req, res, next) => {
    try {
        const announcement = await Announcement.findById(req.params.id);
        if (!announcement) return res.status(404).json({ error: 'Announcement not found' });

        if (req.user.role === 'tpo' && req.body.category && req.body.category !== 'Placement') {
            return res.status(403).json({ error: 'TPO can only manage Placement announcements' });
        }
        const denied = editError(req.user, announcement);
        if (denied) return res.status(403).json({ error: denied });

        const before = summarize(announcement);

        // Copy only the editable fields: the author and storage keys are never set by the client.
        const updates = {};
        for (const field of EDITABLE_FIELDS) {
            if (req.body[field]) updates[field] = req.body[field];
        }
        if (req.body.body) updates.body = sanitizeHtml(req.body.body, sanitizeOptions);
        if (req.body.isImportant !== undefined) {
            updates.isImportant = req.body.isImportant === 'true' || req.body.isImportant === true;
        }
        if (req.body.expiresAt !== undefined) updates.expiresAt = parseExpiry(req.body.expiresAt);

        // Replace cover image if a new one was uploaded
        if (req.files?.coverImage?.[0]) {
            // Delete the old cover image from Supabase
            if (announcement.coverImageKey) {
                await deleteFile(announcement.coverImageKey);
            }
            const f = req.files.coverImage[0];
            const result = await uploadFile({
                buffer: f.buffer,
                mimetype: f.mimetype,
                originalname: f.originalname,
                folder: 'announcements'
            });
            updates.coverImage = result.publicUrl;
            updates.coverImageKey = result.storageKey;
        }

        // Append new attachments
        if (req.files?.attachments?.length) {
            const newAttachments = [];
            for (const f of req.files.attachments) {
                const result = await uploadFile({
                    buffer: f.buffer,
                    mimetype: f.mimetype,
                    originalname: f.originalname,
                    folder: 'announcements'
                });
                newAttachments.push({
                    url: result.publicUrl,
                    name: f.originalname,
                    storageKey: result.storageKey
                });
            }
            updates.attachments = [...(announcement.attachments || []), ...newAttachments];
        }

        // Handle explicit attachment removals (comma-separated storageKeys from client)
        if (req.body.removeAttachmentKeys) {
            const ownKeys = new Set((announcement.attachments || []).map(a => a.storageKey).filter(Boolean));
            const keysToRemove = String(req.body.removeAttachmentKeys).split(',').map(k => k.trim()).filter(k => ownKeys.has(k));
            await Promise.all(keysToRemove.map(key => deleteFile(key)));
            const current = updates.attachments || announcement.attachments || [];
            updates.attachments = current.filter(a => !keysToRemove.includes(a.storageKey));
        }

        Object.assign(announcement, updates);
        await announcement.save();
        await createAuditLog(req.user._id, 'UPDATE', 'Announcement', announcement._id, before, summarize(announcement));
        res.json(announcement);
    } catch (error) {
        next(error);
    }
};

export const deleteAnnouncement = async (req, res, next) => {
    try {
        const announcement = await Announcement.findById(req.params.id);
        if (!announcement) return res.status(404).json({ error: 'Announcement not found' });

        const denied = editError(req.user, announcement);
        if (denied) return res.status(403).json({ error: denied });

        // Delete files from Supabase
        if (announcement.coverImageKey) await deleteFile(announcement.coverImageKey);
        for (const att of (announcement.attachments || [])) {
            if (att.storageKey) await deleteFile(att.storageKey);
        }

        await announcement.deleteOne();
        await createAuditLog(req.user._id, 'DELETE', 'Announcement', announcement._id, summarize(announcement), null);
        res.json({ message: 'Announcement deleted successfully' });
    } catch (error) {
        next(error);
    }
};
