import Enquiry from '../models/Enquiry.js';
import crypto from 'crypto';
import { getPagination } from '../utils/pagination.js';

export const createEnquiry = async (req, res, next) => {
    try {
        // TURNSTILE HOOK: Validation will be added here in Stage 4

        // Generate IP hash for simple rate limiting / tracking
        const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
        const ipHash = crypto.createHash('sha256').update(ip || 'unknown').digest('hex');

        const enquiry = new Enquiry({ ...req.body, ipHash });
        await enquiry.save();
        
        res.status(201).json({ message: 'Enquiry submitted successfully' });
    } catch (error) {
        next(error);
    }
};

export const getEnquiries = async (req, res, next) => {
    try {
        const { status } = req.query;
        const { page, limit, skip } = getPagination(req.query, 20);
        
        const query = {};
        if (status) query.status = status;

        const enquiries = await Enquiry.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
            
        const total = await Enquiry.countDocuments(query);

        res.json({
            data: enquiries,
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
