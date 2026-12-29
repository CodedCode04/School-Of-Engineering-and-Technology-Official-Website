import StudentProfile from '../models/StudentProfile.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { disconnectUser, getIO } from '../socket.js';
import { ensureVerificationCode } from '../utils/id-card-verification.js';
import { createAuditLog } from '../utils/audit.js';
import { canHodAccessBranch, isBranchScopedHod } from '../utils/studentVerificationScope.js';

const sendNotification = async (userId, senderId, message) => {
    try {
        const notif = await Notification.create({
            title: 'Profile Verification Update',
            message,
            type: 'personal',
            sender: senderId,
            target: { scope: 'user', user: userId },
            readBy: []
        });
        const io = getIO();
        const notificationData = await notif.populate('sender', 'name role');
        io.to(userId.toString()).emit('new_notification', notificationData);
    } catch (err) {
        console.error('Notification error:', err);
    }
};

// Never lifts a block that an admin has put on the account.
const approveAccount = (userId) =>
    User.updateOne({ _id: userId, status: { $ne: 'blocked' } }, { $set: { status: 'approved' } });

export const getPendingStudents = async (req, res, next) => {
    try {
        // Registrations whose email is not confirmed yet may not be from the student at all.
        const unconfirmed = await User.find({ role: 'student', emailVerified: false }).distinct('_id');
        const query = { verificationStatus: 'pending', user: { $nin: unconfirmed } };
        
        // HOD sees only their own branch
        if (isBranchScopedHod(req.user)) {
            query.branch = req.user.branch;
        }

        const students = await StudentProfile.find(query).populate('branch');
        res.json(students);
    } catch (error) {
        next(error);
    }
};

export const getVerifiedStudents = async (req, res, next) => {
    try {
        const query = { verificationStatus: 'verified' };
        
        // HOD sees only their own branch
        if (isBranchScopedHod(req.user)) {
            query.branch = req.user.branch;
        }

        const students = await StudentProfile.find(query).populate('branch');
        await Promise.all(students.map(ensureVerificationCode));
        res.json(students);
    } catch (error) {
        next(error);
    }
};

export const verifyStudent = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, reason } = req.body;

        if (!['verified', 'rejected'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        if (status === 'rejected' && !reason) {
            return res.status(400).json({ error: 'Rejection reason is required' });
        }

        const profile = await StudentProfile.findById(id);
        
        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }

        if (!canHodAccessBranch(req.user, profile.branch)) {
            return res.status(403).json({ error: 'You can only verify students from your branch' });
        }

        const account = await User.findById(profile.user).select('status emailVerified');
        if (status === 'verified' && account?.emailVerified === false) {
            return res.status(409).json({ error: 'This student has not confirmed their email yet' });
        }
        if (status === 'verified' && (!account || account.status === 'blocked')) {
            return res.status(409).json({ error: 'This account is blocked. An admin has to unblock it first.' });
        }

        const previousStatus = profile.verificationStatus;
        profile.verificationStatus = status;
        if (status === 'rejected') {
            profile.rejectionReason = reason;
        } else {
            profile.rejectionReason = undefined;
            profile.verifiedBy = req.user._id;
            profile.verifiedAt = new Date();
        }

        await profile.save();

        if (status === 'verified') {
            await approveAccount(profile.user);
        } else {
            // A student who was approved before loses access until the details are right.
            await User.updateOne({ _id: profile.user, status: 'approved' }, { $set: { status: 'pending' } });
        }
        await createAuditLog(req.user._id, 'UPDATE', 'StudentProfile', profile._id, { status: previousStatus }, { status, name: profile.name, enrollmentNo: profile.enrollmentNo, reason });

        // Notification Hook
        await sendNotification(profile.user, req.user._id, `Your profile verification has been ${status}.`);
        if (status === 'rejected') disconnectUser(profile.user);

        res.json({ message: `Student profile ${status} successfully`, profile });
    } catch (error) {
        next(error);
    }
};

export const bulkVerifyStudents = async (req, res, next) => {
    try {
        const { studentIds } = req.body; // array of profile IDs

        if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
            return res.status(400).json({ error: 'studentIds array is required' });
        }

        const query = { _id: { $in: studentIds }, verificationStatus: 'pending' };

        if (isBranchScopedHod(req.user)) {
            query.branch = req.user.branch;
        }

        const pending = await StudentProfile.find(query).populate('user', 'status emailVerified');
        const profiles = pending.filter(profile => profile.user && profile.user.status !== 'blocked' && profile.user.emailVerified !== false);

        const updatePromises = profiles.map(async (profile) => {
            profile.verificationStatus = 'verified';
            profile.rejectionReason = undefined;
            profile.verifiedBy = req.user._id;
            profile.verifiedAt = new Date();
            await profile.save();
            await approveAccount(profile.user);
            await createAuditLog(req.user._id, 'UPDATE', 'StudentProfile', profile._id, { status: 'pending' }, { status: 'verified', name: profile.name, enrollmentNo: profile.enrollmentNo });
            await sendNotification(profile.user._id, req.user._id, `Your profile verification has been verified.`);
        });

        await Promise.all(updatePromises);

        res.json({ message: `${profiles.length} student profiles verified successfully`, verified: profiles.length });
    } catch (error) {
        next(error);
    }
};
