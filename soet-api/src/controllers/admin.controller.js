import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import StudentProfile from '../models/StudentProfile.js';
import AcademicRecord from '../models/AcademicRecord.js';
import Achievement from '../models/Achievement.js';
import AlumniProfile from '../models/AlumniProfile.js';
import JobReferral from '../models/JobReferral.js';
import MentorshipRequest from '../models/MentorshipRequest.js';
import SuccessStory from '../models/SuccessStory.js';
import { createAuditLog } from '../utils/audit.js';
import { disconnectUser } from '../socket.js';

const describe = ({ name, email, role }) => ({ name, email, role });

// Get users based on role and status
export const getUsers = async (req, res, next) => {
    try {
        const { role, status } = req.query;
        let query = {};
        
        if (role) query.role = role;
        if (status) query.status = status;
        
        const users = await User.find(query).select('-password').populate('branch').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        next(error);
    }
};

// Update user status (approve, reject, block, unblock)
export const updateUserStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        if (!['pending', 'approved', 'rejected', 'blocked'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }
        
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        if (user.role === 'admin') {
            return res.status(403).json({ error: 'Cannot change admin status' });
        }
        
        const previousStatus = user.status;
        user.status = status;
        await user.save();
        if (status !== 'approved') disconnectUser(user._id);
        await createAuditLog(req.user._id, 'UPDATE', 'User', user._id, { status: previousStatus }, { ...describe(user), status });
        
        res.json({ message: `User status updated to ${status}`, user: { id: user._id, status: user.status } });
    } catch (error) {
        next(error);
    }
};

export const updateHodVerificationScope = async (req, res, next) => {
    try {
        const { canVerifyAllBranches } = req.body;
        if (typeof canVerifyAllBranches !== 'boolean') {
            return res.status(400).json({ error: 'canVerifyAllBranches must be a boolean' });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        if (user.role !== 'hod') {
            return res.status(400).json({ error: 'Verification scope can only be set for HOD accounts' });
        }

        const previousScope = user.canVerifyAllBranches;
        user.canVerifyAllBranches = canVerifyAllBranches;
        await user.save();
        await createAuditLog(req.user._id, 'UPDATE', 'User', user._id, { canVerifyAllBranches: previousScope }, { ...describe(user), canVerifyAllBranches });

        res.json({
            message: `HOD verification scope set to ${canVerifyAllBranches ? 'all branches' : 'assigned branch'}`,
            user: { id: user._id, canVerifyAllBranches: user.canVerifyAllBranches }
        });
    } catch (error) {
        next(error);
    }
};

// Create TPO (Only Admin can do this)
export const createTPO = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already in use' });
        }
        
        const hashedPassword = await bcrypt.hash(password, 12);
        
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'tpo',
            status: 'approved' // Created by admin, so approved
        });
        
        await createAuditLog(req.user._id, 'CREATE', 'User', user._id, null, describe(user));
        res.status(201).json({ message: 'TPO created successfully', user: { id: user._id, email: user.email, role: user.role } });
    } catch (error) {
        next(error);
    }
};

// Delete User
export const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        if (user.role === 'admin') {
            return res.status(403).json({ error: 'Cannot delete admin' });
        }
        
        // Remove the person's records first, so their enrolment number can be used again.
        await Promise.all([
            StudentProfile.deleteMany({ user: id }),
            AcademicRecord.deleteMany({ student: id }),
            Achievement.deleteMany({ student: id }),
            AlumniProfile.deleteMany({ user: id }),
            JobReferral.deleteMany({ alumni: id }),
            SuccessStory.deleteMany({ alumni: id }),
            MentorshipRequest.deleteMany({ $or: [{ student: id }, { alumni: id }] })
        ]);
        await User.findByIdAndDelete(id);
        disconnectUser(id);
        await createAuditLog(req.user._id, 'DELETE', 'User', user._id, describe(user), null);
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        next(error);
    }
};

export const updateChatBlock = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { blocked, until, reason } = req.body;
        
        const user = await User.findById(id);
        if (!user) return res.status(404).json({ error: 'User not found' });
        
        user.chatBlock = { blocked, until, reason };
        await user.save();
        await createAuditLog(req.user._id, 'UPDATE', 'User', user._id, null, { ...describe(user), chatBlocked: Boolean(blocked), until, reason });
        
        res.json({ message: 'Chat block status updated', chatBlock: user.chatBlock });
    } catch (error) {
        next(error);
    }
};
