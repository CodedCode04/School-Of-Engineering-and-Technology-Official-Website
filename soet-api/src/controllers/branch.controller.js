import Branch from '../models/Branch.js';
import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import AlumniProfile from '../models/AlumniProfile.js';
import Syllabus from '../models/Syllabus.js';
import JobReferral from '../models/JobReferral.js';
import ChatRoom from '../models/ChatRoom.js';
import Message from '../models/Message.js';
import { createAuditLog } from '../utils/audit.js';
import { ensureChatRooms } from '../utils/ensureChatRooms.js';

export const getBranches = async (req, res, next) => {
    try {
        const branches = await Branch.find();
        res.json(branches);
    } catch (error) {
        next(error);
    }
};

export const createBranch = async (req, res, next) => {
    try {
        const { name, code } = req.body;
        const branch = await Branch.create({ name, code });
        
        await ensureChatRooms();
        await createAuditLog(req.user._id, 'CREATE', 'Branch', branch._id, null, { name, code });

        res.status(201).json(branch);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ error: 'Branch name or code already exists' });
        }
        next(error);
    }
};

export const updateBranch = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, code } = req.body;
        const branch = await Branch.findByIdAndUpdate(id, { name, code }, { new: true, runValidators: true });
        
        if (!branch) {
            return res.status(404).json({ error: 'Branch not found' });
        }
        
        await createAuditLog(req.user._id, 'UPDATE', 'Branch', branch._id, null, { name: branch.name, code: branch.code });
        res.json(branch);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ error: 'Branch name or code already exists' });
        }
        next(error);
    }
};

export const deleteBranch = async (req, res, next) => {
    try {
        const { id } = req.params;
        const branch = await Branch.findById(id);
        
        if (!branch) {
            return res.status(404).json({ error: 'Branch not found' });
        }

        const used = await Promise.all([User, StudentProfile, AlumniProfile, Syllabus, JobReferral]
            .map((model) => model.exists({ branch: branch._id })));
        if (used.some(Boolean)) {
            return res.status(409).json({ error: 'This branch still has people, syllabus or job posts. Move or delete them first.' });
        }

        // A branch room without its branch would be open to every student.
        const rooms = await ChatRoom.find({ branch: branch._id }).distinct('_id');
        await Message.deleteMany({ room: { $in: rooms } });
        await ChatRoom.deleteMany({ _id: { $in: rooms } });
        await branch.deleteOne();
        
        await createAuditLog(req.user._id, 'DELETE', 'Branch', branch._id, { name: branch.name, code: branch.code }, null);
        res.json({ message: 'Branch deleted successfully' });
    } catch (error) {
        next(error);
    }
};
