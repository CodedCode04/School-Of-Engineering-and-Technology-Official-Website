import Announcement from '../models/Announcement.js';
import sanitizeHtml from 'sanitize-html';
import { uploadFile, deleteFile } from '../services/supabase.service.js';
import { escapeRegex, getPagination } from '../utils/pagination.js';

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
        const { category, branch, search, all = false } = req.query;
        const { page, limit, skip } = getPagination(req.query, 10);

        let query = {};
        if (!all) {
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
            .sort({ isImportant: -1, publishAt: -1 })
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
        if (!announcement) return res.status(404).json({ error: 'Announcement not found' });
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
            expiresAt: expiresAt ? new Date(expiresAt) : null,
            createdBy: req.user._id
        });

        await announcement.save();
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
        if (req.user.role === 'tpo' && announcement.category !== 'Placement') {
            return res.status(403).json({ error: 'TPO cannot edit non-Placement announcements' });
        }

        const updates = { ...req.body };
        if (updates.body) updates.body = sanitizeHtml(updates.body, sanitizeOptions);
        if (updates.isImportant !== undefined) {
            updates.isImportant = updates.isImportant === 'true' || updates.isImportant === true;
        }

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
            const keysToRemove = req.body.removeAttachmentKeys.split(',').map(k => k.trim());
            keysToRemove.forEach(key => deleteFile(key)); // fire and forget
            const current = updates.attachments || announcement.attachments || [];
            updates.attachments = current.filter(a => !keysToRemove.includes(a.storageKey));
        }

        Object.assign(announcement, updates);
        await announcement.save();
        res.json(announcement);
    } catch (error) {
        next(error);
    }
};

export const deleteAnnouncement = async (req, res, next) => {
    try {
        const announcement = await Announcement.findById(req.params.id);
        if (!announcement) return res.status(404).json({ error: 'Announcement not found' });

        if (req.user.role === 'tpo' && announcement.category !== 'Placement') {
            return res.status(403).json({ error: 'TPO cannot delete non-Placement announcements' });
        }

        // Delete files from Supabase
        if (announcement.coverImageKey) await deleteFile(announcement.coverImageKey);
        for (const att of (announcement.attachments || [])) {
            if (att.storageKey) await deleteFile(att.storageKey);
        }

        await announcement.deleteOne();
        res.json({ message: 'Announcement deleted successfully' });
    } catch (error) {
        next(error);
    }
};
