import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import AcademicRecord from '../models/AcademicRecord.js';
import Achievement from '../models/Achievement.js';
import AlumniProfile from '../models/AlumniProfile.js';
import JobReferral from '../models/JobReferral.js';
import MentorshipRequest from '../models/MentorshipRequest.js';
import SuccessStory from '../models/SuccessStory.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import { isAbandoned } from './email-confirmation.js';
import { deleteStoredFile } from '../services/private-files.js';

/** Delete everything that belongs to a person, except the User document itself. */
export const deleteAccountRecords = async (userId) => {
    const [profile, alumniProfile, achievements, messages] = await Promise.all([
        StudentProfile.findOne({ user: userId }).select('photo resumeFile'),
        AlumniProfile.findOne({ user: userId }).select('photo'),
        Achievement.find({ student: userId }).select('certificateFile'),
        Message.find({ sender: userId, attachment: { $type: 'string' } }).select('attachment')
    ]);

    await Promise.all([
        StudentProfile.deleteMany({ user: userId }),
        AcademicRecord.deleteMany({ student: userId }),
        Achievement.deleteMany({ student: userId }),
        AlumniProfile.deleteMany({ user: userId }),
        JobReferral.deleteMany({ alumni: userId }),
        SuccessStory.deleteMany({ alumni: userId }),
        MentorshipRequest.deleteMany({ $or: [{ student: userId }, { alumni: userId }] }),
        Message.deleteMany({ sender: userId }),
        // Notices a staff member sent to a whole role or branch stay up.
        Notification.deleteMany({ $or: [{ 'target.user': userId }, { sender: userId, type: 'personal' }] })
    ]);

    await Promise.all([
        profile?.photo,
        profile?.resumeFile,
        alumniProfile?.photo,
        ...achievements.map((achievement) => achievement.certificateFile),
        ...messages.map((message) => message.attachment)
    ].filter(Boolean).map(deleteStoredFile));
};

/** Remove a registration whose email was never confirmed in time. Resolves to whether it was removed. */
export const removeIfAbandoned = async (user) => {
    if (!isAbandoned(user)) return false;
    await deleteAccountRecords(user._id);
    await User.deleteOne({ _id: user._id });
    return true;
};

/**
 * Check that a student may use this enrolment number. Accounts deleted by older
 * versions left their profile behind; such a leftover is removed here so the
 * student can register again.
 */
export const isEnrollmentNoFree = async (enrollmentNo, forUserId) => {
    const holder = await StudentProfile.findOne({ enrollmentNo: String(enrollmentNo) }).select('user');
    if (!holder || (forUserId && holder.user.equals(forUserId))) return true;
    const owner = await User.findById(holder.user);
    if (owner) return removeIfAbandoned(owner);
    await deleteAccountRecords(holder.user);
    return true;
};
