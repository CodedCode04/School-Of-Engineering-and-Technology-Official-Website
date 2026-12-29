import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import AlumniProfile from '../models/AlumniProfile.js';
import StudentProfile from '../models/StudentProfile.js';
import { announceStudent } from './auth.controller.js';
import { createAuditLog } from '../utils/audit.js';
import { deleteAccountRecords } from '../utils/account-records.js';
import { disconnectUser } from '../socket.js';

const describe = ({ name, email, role }) => ({ name, email, role });

// Get users based on role and status
export const getUsers = async (req, res, next) => {
    try {
        const { role, status } = req.query;
        let query = {};
        
        if (role) query.role = role;
        if (status) query.status = status;
        
        const users = await User.find(query).select('-password +googleSub').populate('branch').sort({ createdAt: -1 });
        const ids = users.map((user) => user._id);
        const [students, alumni] = await Promise.all([
            StudentProfile.find({ user: { $in: ids } }).select('user enrollmentNo phone verificationStatus').lean(),
            AlumniProfile.find({ user: { $in: ids } }).select('user enrollmentNo passingYear phone company role linkedin').lean()
        ]);
        const details = new Map([...students, ...alumni].map(({ user, _id, ...rest }) => [user.toString(), rest]));

        res.json(users.map((user) => {
            const { googleSub, ...data } = user.toObject();
            // Proven by the emailed link or by Google.
            return { ...data, emailVerified: Boolean(googleSub) || user.emailVerified === true, awaitingEmail: user.emailVerified === false, details: details.get(user.id) || null };
        }));
    } catch (error) {
        next(error);
    }
};

// Update user status (approve, reject, block, unblock)
export const updateUserStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        let { status } = req.body;
        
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
        if (status === 'approved' && previousStatus !== 'blocked' && user.emailVerified === false) {
            return res.status(409).json({ error: 'This person has not confirmed their email yet' });
        }
        if (user.role === 'student' && status === 'approved') {
            const profile = await StudentProfile.findOne({ user: user._id });
            const isVerified = profile?.verificationStatus === 'verified';

            if (previousStatus === 'blocked') {
                // Unblocking is not an approval: unchecked details go back to waiting.
                if (!isVerified) status = 'pending';
            } else if (!profile) {
                return res.status(409).json({ error: 'This student has not sent their details yet, so there is nothing to approve.' });
            } else if (!isVerified) {
                // One approval covers both the account and the student's details.
                profile.verificationStatus = 'verified';
                profile.rejectionReason = undefined;
                profile.verifiedBy = req.user._id;
                profile.verifiedAt = new Date();
                await profile.save();
            }
        }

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

// For a person who cannot get the confirmation email: the admin vouches for them.
// The address still counts as not proven.
export const waiveEmailConfirmation = async (req, res, next) => {
    try {
        const user = await User.findOneAndUpdate({ _id: req.params.id, emailVerified: false }, { $unset: { emailVerified: 1 } });
        if (!user) return res.status(404).json({ error: 'This account is not waiting for an email confirmation' });
        await announceStudent(user);
        await createAuditLog(req.user._id, 'UPDATE', 'User', user._id, null, { ...describe(user), change: 'allowed without email confirmation' });
        res.json({ message: 'The account no longer needs an email confirmation' });
    } catch (error) {
        next(error);
    }
};

// Give a person who forgot their password a temporary one. It is shown to the admin once.
export const resetPassword = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id).select('+tokenVersion');
        if (!user) return res.status(404).json({ error: 'User not found' });
        if (user.role === 'admin') {
            return res.status(403).json({ error: 'Admins change their password on their own account page' });
        }

        const temporaryPassword = randomBytes(9).toString('base64url');
        user.password = await bcrypt.hash(temporaryPassword, 10);
        user.passwordSet = true;
        user.mustChangePassword = true;
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        await user.save();
        disconnectUser(user._id);
        await createAuditLog(req.user._id, 'UPDATE', 'User', user._id, null, { ...describe(user), change: 'password reset' });
        res.json({ temporaryPassword });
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
        await deleteAccountRecords(user._id);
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
