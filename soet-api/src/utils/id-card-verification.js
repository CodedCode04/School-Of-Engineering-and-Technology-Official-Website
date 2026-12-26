import { randomBytes } from 'node:crypto';
import StudentProfile from '../models/StudentProfile.js';

const CODE_PATTERN = /^[A-Za-z0-9_-]{24}$/;

export const createVerificationCode = () => randomBytes(18).toString('base64url');

export const isVerificationCode = (value) => typeof value === 'string' && CODE_PATTERN.test(value);

/**
 * Give an approved profile its permanent QR code. Profiles approved before QR
 * codes existed get one the first time their card is loaded.
 */
export const ensureVerificationCode = async (profile) => {
    if (profile.verificationStatus !== 'verified' || profile.verificationCode) return profile;

    // The filter keeps two simultaneous requests from issuing different codes.
    await StudentProfile.updateOne(
        { _id: profile._id, verificationCode: { $exists: false } },
        { $set: { verificationCode: createVerificationCode() } }
    );
    const saved = await StudentProfile.findById(profile._id).select('verificationCode');
    profile.verificationCode = saved?.verificationCode;
    return profile;
};

// A card stays valid through the whole of its "valid upto" date in India.
export const isCardExpired = (validUntil, now = new Date()) => {
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
    return today > new Date(validUntil).toISOString().slice(0, 10);
};

// Returns an error message, or null when the date can go on a new card.
export const validUntilError = (validUntil, now = new Date()) => {
    if (!validUntil || Number.isNaN(new Date(validUntil).getTime())) {
        return 'Enter a valid ID card expiry date';
    }
    return isCardExpired(validUntil, now)
        ? 'The ID card "Valid Until" date has already passed. Enter the date your course ends, not your date of birth.'
        : null;
};

/**
 * Build the public response for a scanned card. Anyone holding the card can
 * see this, so phone, email and father's name must stay out of it.
 * Expects `user` and `verifiedBy` to be populated.
 */
export const toPublicVerification = (profile, now = new Date()) => {
    if (profile.verificationStatus !== 'verified' || profile.user?.status !== 'approved') {
        return { status: 'revoked' };
    }

    const approverRole = { admin: 'Admin', hod: 'HOD' }[profile.verifiedBy?.role];
    return {
        status: isCardExpired(profile.validUntil, now) ? 'expired' : 'valid',
        student: {
            name: profile.name,
            enrollmentNo: profile.enrollmentNo,
            course: profile.course,
            department: profile.department,
            sessionBatch: profile.sessionBatch,
            validUntil: profile.validUntil,
            photo: profile.photo
        },
        approval: { by: approverRole || 'HOD/Admin', at: profile.verifiedAt || null }
    };
};
