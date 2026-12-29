import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import Branch from '../models/Branch.js';
import StudentProfile from '../models/StudentProfile.js';
import AlumniProfile from '../models/AlumniProfile.js';
import { notifyVerificationReviewers } from './student.controller.js';
import { isEmailEnabled, sendConfirmationEmail } from '../services/email.service.js';
import { signConfirmationToken, verifyConfirmationToken } from '../utils/email-confirmation.js';
import { deleteCloudinaryUrl, uploadImage } from '../services/cloudinary.service.js';
import { newSession, signAccessToken } from '../utils/access-token.js';
import { readToken, revokeSession } from '../utils/session.js';
import { deleteAccountRecords, isEnrollmentNoFree, removeIfAbandoned } from '../utils/account-records.js';
import { createAuditLog } from '../utils/audit.js';
import { disconnectUser } from '../socket.js';
import { httpError } from '../utils/http-error.js';
import { validUntilError } from '../utils/id-card-verification.js';
import { loginPortalError } from '../utils/login-portal.js';
import { toWebUrl } from '../utils/safe-url.js';
import { getGoogleClientId } from '../utils/google-client-id.js';
import {
    signGoogleRegistrationToken,
    verifyGoogleRegistrationToken
} from '../utils/google-registration.js';

const googleClient = new OAuth2Client();
const UNKNOWN_USER_HASH = bcrypt.hashSync(randomBytes(16).toString('hex'), 10);
const GOOGLE_ROLES = ['student', 'alumni'];
const GOOGLE_ROLE_ERROR = 'Google Sign-In is only available for student and alumni accounts. Please use your portal credentials.';

const getCookieOptions = () => {
    const isProduction = process.env.NODE_ENV === 'production';
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax'
    };
};

const issueToken = (res, user, session) => {
    const token = signAccessToken(user, session);
    res.cookie('accessToken', token, { ...getCookieOptions(), maxAge: 60 * 60 * 1000 });
    return token;
};

const createSession = async (res, user, extra = {}) => {
    const token = issueToken(res, user, newSession());
    await user.populate('branch', 'name code');

    res.json({
        ...extra,
        token,
        user: {
            _id: user._id,
            id: user._id,
            email: user.email,
            name: user.name,
            role: user.role,
            status: user.status,
            branch: user.branch,
            passwordSet: user.passwordSet,
            mustChangePassword: user.mustChangePassword
        }
    });
};

// Create the account and, for students and alumni, the full profile in one go,
// so that a person fills in one form and is approved once.
const createAccount = async ({ details, email, password, file, googleSub }) => {
    const { role, name, branch: branchId } = details;

    const branch = await Branch.findById(branchId).select('_id');
    if (!branch) throw httpError(400, 'Select a valid branch or specialization');

    let linkedin;
    if (role === 'student') {
        if (!file) throw httpError(400, 'Photo is required');
        const dateError = validUntilError(details.validUntil);
        if (dateError) throw httpError(400, dateError);
        if (!(await isEnrollmentNoFree(details.enrollmentNo))) {
            throw httpError(409, 'Another account already uses this enrolment number');
        }
    }
    if (role === 'alumni') linkedin = toWebUrl(details.linkedin, 'LinkedIn profile');

    const hashedPassword = await bcrypt.hash(password, 10);
    let photo;
    let user;
    try {
        if (file && ['student', 'alumni'].includes(role)) {
            photo = (await uploadImage(file, role === 'student' ? 'profiles' : 'alumni')).url;
        }

        user = await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            branch: branch._id,
            googleSub,
            emailVerified: googleSub ? true : (isEmailEnabled() ? false : undefined),
            passwordSet: !googleSub,
            ...(['teacher', 'hod'].includes(role) && {
                employeeId: details.employeeId,
                designation: details.designation,
                phone: details.phone
            }),
            status: 'pending' // Everyone starts as pending
        });

        if (role === 'student') {
            const profile = await StudentProfile.create({
                user: user._id,
                name,
                email: user.email,
                branch: branch._id,
                photo,
                enrollmentNo: details.enrollmentNo,
                fatherName: details.fatherName,
                course: details.course,
                department: details.department,
                sessionBatch: details.sessionBatch,
                phone: details.phone,
                validUntil: details.validUntil,
                currentYear: details.currentYear,
                semester: details.semester,
                verificationStatus: 'pending'
            });
            // Otherwise reviewers hear about it once the email is confirmed.
            if (user.emailVerified !== false) await notifyVerificationReviewers(profile);
        }

        if (role === 'alumni') {
            await AlumniProfile.create({
                user: user._id,
                email: user.email,
                branch: branch._id,
                photo,
                linkedin,
                enrollmentNo: details.enrollmentNo,
                passingYear: details.passingYear,
                phone: details.phone,
                company: details.company,
                role: details.jobTitle,
                location: details.location
            });
        }

        return user;
    } catch (error) {
        // Never leave half an account behind: it would block the next attempt.
        if (user) {
            await deleteAccountRecords(user._id);
            await User.deleteOne({ _id: user._id });
        }
        if (photo) await deleteCloudinaryUrl(photo);
        if (error.code === 11000) {
            throw httpError(409, error.keyPattern?.enrollmentNo
                ? 'Another account already uses this enrolment number'
                : 'An account with this email already exists. Please sign in instead.');
        }
        throw error;
    }
};

const RESEND_WAIT_MS = 2 * 60 * 1000;

const sendConfirmation = async (user) => {
    const sent = await sendConfirmationEmail(user, signConfirmationToken(user));
    if (sent) await User.updateOne({ _id: user._id }, { $set: { confirmationSentAt: new Date() } });
    return sent;
};

/** Tell the reviewers about a student whose registration can now be checked. */
export const announceStudent = async (user) => {
    if (user.role !== 'student') return;
    const profile = await StudentProfile.findOne({ user: user._id, verificationStatus: 'pending' });
    if (profile) await notifyVerificationReviewers(profile);
};

/** Opened from the link in the confirmation email. */
export const confirmEmail = async (req, res, next) => {
    let decoded;
    try {
        decoded = verifyConfirmationToken(req.body.token);
    } catch {
        return res.status(400).json({ error: 'This link has expired or is not valid. Log in to get a new one.' });
    }
    try {
        const user = await User.findOne({ _id: decoded.id, email: decoded.email });
        if (!user) {
            return res.status(400).json({ error: 'This registration no longer exists. Please register again.' });
        }
        if (user.emailVerified !== true) {
            const wasWaiting = user.emailVerified === false;
            user.emailVerified = true;
            await user.save();
            if (wasWaiting) await announceStudent(user);
        }
        res.json({ message: 'Email confirmed', status: user.status });
    } catch (error) {
        next(error);
    }
};

/** Needs the password, so nobody can flood someone else's inbox. */
export const resendConfirmation = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        const isMatch = await bcrypt.compare(password, user?.password || UNKNOWN_USER_HASH);
        if (!user || !isMatch) return res.status(401).json({ error: 'Invalid credentials' });
        if (user.emailVerified !== false) return res.status(400).json({ error: 'This email is already confirmed. You can log in.' });
        if (user.confirmationSentAt && Date.now() - user.confirmationSentAt.getTime() < RESEND_WAIT_MS) {
            return res.status(429).json({ error: 'We just sent you a link. Check your inbox and spam folder, or try again in two minutes.' });
        }
        if (!(await sendConfirmation(user))) {
            return res.status(503).json({ error: 'The email could not be sent. Try again tomorrow, or contact the school office.' });
        }
        res.json({ message: 'We sent you a new link.' });
    } catch (error) {
        next(error);
    }
};

export const register = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser && !(await removeIfAbandoned(existingUser))) {
            return res.status(409).json({ error: 'An account with this email already exists. Please sign in instead.' });
        }

        const user = await createAccount({ details: req.body, email, password, file: req.file });
        const mustConfirmEmail = user.emailVerified === false;
        res.status(201).json({
            message: mustConfirmEmail ? 'Registration successful. Confirm your email.' : 'Registration successful. Pending approval.',
            mustConfirmEmail,
            emailSent: mustConfirmEmail ? await sendConfirmation(user) : undefined,
            user: { id: user._id, email: user.email, role: user.role, status: user.status }
        });
    } catch (error) {
        next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+tokenVersion');
        // An unknown email takes as long to answer as a wrong password.
        const isMatch = await bcrypt.compare(password, user?.password || UNKNOWN_USER_HASH);
        if (!user || !isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Checked after the password, so these never reveal who has an account.
        if (user.status === 'blocked') {
            return res.status(403).json({ error: 'Account is blocked' });
        }

        const portalError = loginPortalError(user.role, req.body.portal);
        if (portalError) {
            return res.status(403).json({ error: portalError });
        }
        if (user.emailVerified === false) {
            return res.status(403).json({ error: 'Confirm your email first: open the link we sent you.', code: 'EMAIL_NOT_CONFIRMED' });
        }

        await createSession(res, user);
    } catch (error) {
        next(error);
    }
};

const verifyGoogleCredential = async (idToken) => {
    const ticket = await googleClient.verifyIdToken({ idToken, audience: getGoogleClientId() });
    return ticket.getPayload();
};

/**
 * Connect an account to the Google account that owns its email address.
 * Whoever registered with a password never proved that the address is theirs,
 * so that password and every open session stop working here, unless the emailed
 * link proved it. Resolves to whether the password was removed.
 */
const linkGoogleAccount = async (user, googleSub) => {
    const wasWaiting = user.emailVerified === false;
    const ownsPassword = user.emailVerified === true; // proven by the emailed link
    user.googleSub = googleSub;
    user.emailVerified = true;
    if (ownsPassword) {
        await user.save();
        return false;
    }
    user.password = await bcrypt.hash(randomBytes(32).toString('hex'), 10);
    user.passwordSet = false;
    user.mustChangePassword = false;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    disconnectUser(user._id);
    if (wasWaiting) await announceStudent(user);
    return true;
};

export const googleLogin = async (req, res, next) => {
    const clientId = getGoogleClientId();
    if (!clientId) {
        return res.status(503).json({ error: 'Google sign-in is not configured' });
    }

    let payload;
    try {
        payload = await verifyGoogleCredential(req.body.credential);
    } catch {
        return res.status(401).json({ error: 'Invalid Google credential' });
    }

    if (!payload?.email || payload.email_verified !== true) {
        return res.status(401).json({ error: 'Google account email is not verified' });
    }

    try {
        const user = await User.findOne({ email: payload.email.toLowerCase() }).select('+googleSub +tokenVersion');
        if (user && !GOOGLE_ROLES.includes(user.role)) {
            return res.status(403).json({ error: GOOGLE_ROLE_ERROR });
        }

        if (user?.status === 'blocked') {
            return res.status(403).json({ error: 'Account is blocked' });
        }

        const portalError = user && loginPortalError(user.role, req.body.portal);
        if (portalError) {
            return res.status(403).json({ error: portalError });
        }

        if (!user) {
            if (!payload.name || !payload.sub) {
                return res.status(401).json({ error: 'Google account did not provide a verified name and email' });
            }

            const registrationToken = signGoogleRegistrationToken({
                sub: payload.sub,
                email: payload.email.toLowerCase(),
                name: payload.name
            });

            return res.json({
                requiresRegistration: true,
                registrationToken,
                profile: { name: payload.name, email: payload.email.toLowerCase() }
            });
        }

        if (user.googleSub && user.googleSub !== payload.sub) {
            return res.status(403).json({ error: 'This account is linked to a different Google account. Contact the school office.' });
        }
        const passwordRemoved = !user.googleSub && await linkGoogleAccount(user, payload.sub);

        await createSession(res, user, { passwordRemoved });
    } catch (error) {
        next(error);
    }
};

/** Set a new password. The person proves who they are with the old one, or with Google. */
export const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, credential, newPassword } = req.body;
        const user = await User.findById(req.user._id).select('+googleSub +tokenVersion');

        let confirmed = false;
        if (credential) {
            const payload = await verifyGoogleCredential(credential).catch(() => null);
            confirmed = Boolean(payload?.sub) && payload.sub === user.googleSub;
        } else if (currentPassword) {
            confirmed = await bcrypt.compare(currentPassword, user.password);
        }
        if (!confirmed) {
            return res.status(400).json({ error: credential ? 'That Google account is not the one linked to this account' : 'Your current password is not correct' });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        user.passwordSet = true;
        user.mustChangePassword = false;
        user.tokenVersion = (user.tokenVersion || 0) + 1; // logs out every other device
        await user.save();
        disconnectUser(user._id);
        await createAuditLog(user._id, 'UPDATE', 'User', user._id, null, { name: user.name, email: user.email, role: user.role, change: 'password' });
        await createSession(res, user);
    } catch (error) {
        next(error);
    }
};

export const registerGoogleUser = async (req, res, next) => {
    let registration;
    try {
        registration = verifyGoogleRegistrationToken(req.body.registrationToken);
    } catch {
        return res.status(401).json({ error: 'Google registration session expired or is invalid. Please sign up with Google again.' });
    }

    if (
        registration.purpose !== 'google-registration' ||
        registration.emailVerified !== true ||
        typeof registration.email !== 'string' ||
        typeof registration.name !== 'string' ||
        typeof registration.googleSub !== 'string'
    ) {
        return res.status(401).json({ error: 'Google registration session is invalid. Please sign up with Google again.' });
    }

    try {
        const existingUser = await User.findOne({ email: registration.email });
        if (existingUser) {
            if (!GOOGLE_ROLES.includes(existingUser.role)) {
                return res.status(403).json({ error: GOOGLE_ROLE_ERROR });
            }
            return res.status(409).json({ error: 'An account with this email already exists. Please sign in instead.' });
        }

        const user = await createAccount({
            details: req.body,
            email: registration.email,
            password: randomBytes(32).toString('hex'),
            file: req.file,
            googleSub: registration.googleSub
        });

        res.status(201).json({
            message: 'Registration successful. Pending approval.',
            user: { id: user._id, email: user.email, name: user.name, role: user.role, status: user.status }
        });
    } catch (error) {
        next(error);
    }
};

export const logout = async (req, res, next) => {
    try {
        const token = readToken(req);
        // An expired or invalid token is already logged out.
        if (token) await revokeSession(token).catch(() => {});
        res.clearCookie('refreshToken', getCookieOptions()); // set by older versions
        res.clearCookie('accessToken', getCookieOptions());
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        next(error);
    }
};

export const me = async (req, res, next) => {
    try {
        // Renews the cookie too, so an active person stays logged in.
        const token = issueToken(res, req.user, req.session);
        await req.user.populate?.('branch', 'name code');
        res.json({ user: req.user, token });
    } catch (error) {
        next(error);
    }
};
