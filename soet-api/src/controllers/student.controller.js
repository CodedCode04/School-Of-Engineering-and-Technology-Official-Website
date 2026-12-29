import StudentProfile from '../models/StudentProfile.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import Branch from '../models/Branch.js';
import { disconnectUser, getIO } from '../socket.js';
import { uploadImage } from '../services/cloudinary.service.js';
import { isEnrollmentNoFree } from '../utils/account-records.js';
import { ensureVerificationCode, validUntilError } from '../utils/id-card-verification.js';

export const notifyVerificationReviewers = async (profile) => {
    try {
        const reviewers = await User.find({
            $or: [
                { role: 'admin' },
                {
                    role: 'hod',
                    status: 'approved',
                    $or: [
                        { branch: profile.branch },
                        { canVerifyAllBranches: true }
                    ]
                }
            ]
        }).select('_id');

        if (reviewers.length === 0) return;

        const notifications = await Notification.insertMany(reviewers.map(reviewer => ({
            title: 'Student profile awaiting verification',
            message: 'A student profile has been submitted for verification.',
            type: 'personal',
            sender: profile.user,
            target: { scope: 'user', user: reviewer._id },
            readBy: []
        })));

        const io = getIO();
        await Promise.all(notifications.map(async (notification) => {
            const notificationData = await notification.populate('sender', 'name role');
            const reviewerId = notification.target.user.toString();
            io.to(reviewerId).emit('new_notification', notificationData);
            io.to(reviewerId).emit('student_verification_submitted', {
                profileId: profile._id.toString()
            });
        }));
    } catch (error) {
        console.error('Failed to notify verification reviewers:', error);
    }
};

export const getProfile = async (req, res, next) => {
    try {
        const profile = await StudentProfile.findOne({ user: req.user._id }).populate('branch');
        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }
        res.json(await ensureVerificationCode(profile));
    } catch (error) {
        next(error);
    }
};

// The account follows the submitted branch, and waits until staff checked the details.
const awaitApproval = async (user, branch) => {
    const wasApproved = user.status === 'approved';
    user.branch = branch;
    user.status = 'pending';
    await user.save();
    if (wasApproved) disconnectUser(user._id);
};

export const submitProfile = async (req, res, next) => {
    try {
        const existingProfile = await StudentProfile.findOne({ user: req.user._id });
        
        if (existingProfile && existingProfile.verificationStatus !== 'rejected') {
            return res.status(400).json({ error: 'Profile already submitted' });
        }

        const {
            enrollmentNo, name, fatherName, course, department,
            sessionBatch, phone, validUntil, email, currentYear, semester, branch
        } = req.body;

        // A rejected student may keep the photo they already sent.
        if (!req.file && !existingProfile?.photo) {
            return res.status(400).json({ error: 'Photo is required' });
        }

        const dateError = validUntilError(validUntil);
        if (dateError) {
            return res.status(400).json({ error: dateError });
        }

        if (!(await Branch.exists({ _id: branch }))) {
            return res.status(400).json({ error: 'Select a valid branch or specialization' });
        }
        if (!(await isEnrollmentNoFree(enrollmentNo, req.user._id))) {
            return res.status(409).json({ error: 'Another account already uses this enrolment number' });
        }

        // Upload photo to Cloudinary
        const photoPath = req.file
            ? (await uploadImage(req.file, 'profiles')).url
            : existingProfile.photo;

        if (existingProfile) {
            // Update existing profile
            existingProfile.enrollmentNo = enrollmentNo;
            existingProfile.name = name;
            existingProfile.fatherName = fatherName;
            existingProfile.course = course;
            existingProfile.department = department;
            existingProfile.sessionBatch = sessionBatch;
            existingProfile.phone = phone;
            existingProfile.validUntil = validUntil;
            existingProfile.photo = photoPath;
            existingProfile.email = email;
            existingProfile.currentYear = currentYear;
            existingProfile.semester = semester;
            existingProfile.branch = branch;
            existingProfile.verificationStatus = 'pending';
            existingProfile.rejectionReason = undefined;
            
            await existingProfile.save();
            await awaitApproval(req.user, branch);
            await notifyVerificationReviewers(existingProfile);
            return res.json({ message: 'Profile resubmitted successfully', profile: existingProfile });
        }

        const newProfile = await StudentProfile.create({
            user: req.user._id,
            enrollmentNo,
            name,
            fatherName,
            course,
            department,
            sessionBatch,
            phone,
            validUntil,
            photo: photoPath,
            email,
            currentYear,
            semester,
            branch,
            verificationStatus: 'pending'
        });

        await awaitApproval(req.user, branch);
        await notifyVerificationReviewers(newProfile);
        res.status(201).json({ message: 'Profile submitted successfully', profile: newProfile });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ error: 'Enrollment No or User profile already exists' });
        }
        next(error);
    }
};
