import AuditLog from '../models/AuditLog.js';
import { getPagination } from '../utils/pagination.js';

export const getAuditLogs = async (req, res, next) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Only admins can view audit logs' });
        }

        const { actor, action, startDate, endDate, entity } = req.query;
        const { limit, skip } = getPagination(req.query, 50);
        let query = {};

        if (actor) query.actor = actor;
        if (action) query.action = action;
        if (entity) query.entity = entity;
        
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(`${startDate}T00:00:00+05:30`);
            // Dates are whole days in India, so the end date itself is included.
            if (endDate) query.createdAt.$lte = new Date(`${endDate}T23:59:59.999+05:30`);
        }

        const logs = await AuditLog.find(query)
            .populate('actor', 'name role email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
            
        res.json(logs);
    } catch (error) {
        next(error);
    }
};
