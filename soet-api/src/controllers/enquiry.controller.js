import Enquiry from '../models/Enquiry.js';
import crypto from 'crypto';
import { getPagination } from '../utils/pagination.js';
import { createAuditLog } from '../utils/audit.js';
import { addSubscriber } from './newsletter.controller.js';

export const createEnquiry = async (req, res, next) => {
    try {
        const { name, email, phone, inquiryType, subject, message, newsletter } = req.body;

        // Generate IP hash for simple rate limiting / tracking
        const ipHash = crypto.createHash('sha256').update(req.ip || 'unknown').digest('hex');

        const enquiry = new Enquiry({ name, email, phone, inquiryType, subject, message, ipHash });
        await enquiry.save();
        if (newsletter) await addSubscriber(email);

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

export const updateEnquiryStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        if (!['Pending', 'Reviewed', 'Resolved'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const enquiry = await Enquiry.findById(req.params.id);
        if (!enquiry) return res.status(404).json({ error: 'Enquiry not found' });

        const previousStatus = enquiry.status;
        enquiry.status = status;
        await enquiry.save();
        await createAuditLog(req.user._id, 'UPDATE', 'Enquiry', enquiry._id, { status: previousStatus }, { status });
        res.json(enquiry);
    } catch (error) {
        next(error);
    }
};
