import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { APPROVED_ROOM, getIO } from '../socket.js';
import { getPagination } from '../utils/pagination.js';

// Which notices a person may read. Until the account is approved, only personal ones.
const recipientScopes = (user) => {
    const scopes = [{ 'target.scope': 'user', 'target.user': user._id }];
    if (user.role !== 'admin' && user.status !== 'approved') return scopes;
    scopes.push({ 'target.scope': 'all' }, { 'target.scope': 'role', 'target.role': user.role });
    if (user.branch) scopes.push({ 'target.scope': 'branch', 'target.branch': user.branch });
    return scopes;
};

const ROOMS = {
    all: () => APPROVED_ROOM,
    role: (target) => `role:${target.role}`,
    branch: (target) => `branch:${target.branch}`,
    user: (target) => target.user.toString()
};
const emitTo = (target, event, data) => getIO().to(ROOMS[target.scope](target)).emit(event, data);

/** An HOD writes to their own branch or to one person in it. */
const hodMayTarget = async (hod, target) => {
    if (!hod.branch) return false;
    if (target.scope === 'branch') return target.branch === hod.branch.toString();
    return target.scope === 'user' && Boolean(await User.exists({ _id: target.user, branch: hod.branch }));
};

export const createNotification = async (req, res, next) => {
    try {
        const { title, message, type, target, attachments } = req.body;

        // The route already limits this to approved admin, HOD and TPO accounts.
        if (req.user.role === 'hod' && !(await hodMayTarget(req.user, target))) {
            return res.status(403).json({ error: 'You can send notices only to your own branch or to people in it' });
        }

        const notification = await Notification.create({
            title,
            message,
            type,
            target,
            attachments: attachments || [],
            sender: req.user._id,
            readBy: []
        });

        emitTo(target, 'new_notification', await notification.populate('sender', 'name role'));

        res.status(201).json(notification);
    } catch (error) {
        next(error);
    }
};

export const getNotifications = async (req, res, next) => {
    try {
        const { unread } = req.query;
        const { page, limit, skip } = getPagination(req.query, 20);

        const query = { $or: recipientScopes(req.user) };

        if (unread === 'true') {
            query.readBy = { $ne: req.user._id };
        }

        const notifications = await Notification.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('sender', 'name role');

        const total = await Notification.countDocuments(query);

        const me = req.user._id;
        res.json({
            // Who else has read a notice is nobody's business.
            notifications: notifications.map((item) => ({
                ...item.toObject(),
                readBy: item.readBy.some((id) => id.equals(me)) ? [me] : []
            })),
            total,
            page: parseInt(page),
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        next(error);
    }
};

export const markRead = async (req, res, next) => {
    try {
        const notification = await Notification.findOne({
            _id: req.params.id,
            $or: recipientScopes(req.user)
        });
        if (!notification) return res.status(404).json({ error: 'Notification not found' });

        if (!notification.readBy.includes(req.user._id)) {
            notification.readBy.push(req.user._id);
            await notification.save();
        }

        res.json({ message: 'Marked as read' });
    } catch (error) {
        next(error);
    }
};

export const markAllRead = async (req, res, next) => {
    try {
        const query = { $or: recipientScopes(req.user), readBy: { $ne: req.user._id } };
        await Notification.updateMany(query, { $addToSet: { readBy: req.user._id } });

        res.json({ message: 'All marked as read' });
    } catch (error) {
        next(error);
    }
};

export const getSentNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.find({ sender: req.user._id })
            .sort({ createdAt: -1 });
        res.json(notifications);
    } catch (error) {
        next(error);
    }
};

export const editNotification = async (req, res, next) => {
    try {
        const { title, message } = req.body;
        const notification = await Notification.findById(req.params.id);

        if (!notification) return res.status(404).json({ error: 'Not found' });

        if (notification.sender.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized' });
        }

        notification.title = title || notification.title;
        notification.message = message || notification.message;
        await notification.save();

        await notification.populate('sender', 'name role');
        const { readBy, ...update } = notification.toObject();
        emitTo(notification.target, 'update_notification', update);

        res.json(update);
    } catch (error) {
        next(error);
    }
};

export const deleteNotification = async (req, res, next) => {
    try {
        const notification = await Notification.findById(req.params.id);
        if (!notification) return res.status(404).json({ error: 'Not found' });

        if (notification.sender.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized' });
        }

        await notification.deleteOne();

        emitTo(notification.target, 'delete_notification', req.params.id);

        res.json({ message: 'Deleted successfully' });
    } catch (error) {
        next(error);
    }
};
