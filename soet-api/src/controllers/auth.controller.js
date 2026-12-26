import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import Branch from '../models/Branch.js';
import { signAccessToken } from '../utils/access-token.js';
import { getGoogleClientId } from '../utils/google-client-id.js';
import {
    signGoogleRegistrationToken,
    verifyGoogleRegistrationToken
} from '../utils/google-registration.js';

const googleClient = new OAuth2Client();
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

const createSession = async (res, user) => {
    const token = signAccessToken(user);
    await user.populate('branch', 'name code');

    res.cookie('accessToken', token, { ...getCookieOptions(), maxAge: 60 * 60 * 1000 });

    res.json({
        token,
        user: {
            _id: user._id,
            id: user._id,
            email: user.email,
            name: user.name,
            role: user.role,
            status: user.status,
            branch: user.branch
        }
    });
};

export const register = async (req, res, next) => {
    try {
        const { name, email, password, role, branch } = req.body;

        // Never trust client role for admin/tpo
        if (role === 'admin' || role === 'tpo') {
            return res.status(403).json({ error: 'Cannot register as admin or tpo directly' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already in use' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            branch,
            status: 'pending' // Everyone starts as pending
        });

        res.status(201).json({ message: 'Registration successful. Pending approval.', user: { id: user._id, email: user.email, role: user.role, status: user.status } });
    } catch (error) {
        next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        if (user.status === 'blocked') {
            return res.status(403).json({ error: 'Account is blocked' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        await createSession(res, user);
    } catch (error) {
        next(error);
    }
};

export const googleLogin = async (req, res, next) => {
    const clientId = getGoogleClientId();
    if (!clientId) {
        return res.status(503).json({ error: 'Google sign-in is not configured' });
    }

    let payload;
    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: req.body.credential,
            audience: clientId
        });
        payload = ticket.getPayload();
    } catch {
        return res.status(401).json({ error: 'Invalid Google credential' });
    }

    if (!payload?.email || payload.email_verified !== true) {
        return res.status(401).json({ error: 'Google account email is not verified' });
    }

    try {
        const user = await User.findOne({ email: payload.email.toLowerCase() });
        if (user && !GOOGLE_ROLES.includes(user.role)) {
            return res.status(403).json({ error: GOOGLE_ROLE_ERROR });
        }

        if (user?.status === 'blocked') {
            return res.status(403).json({ error: 'Account is blocked' });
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

        const branch = await Branch.findById(req.body.branch);
        if (!branch) {
            return res.status(400).json({ error: 'Select a valid branch or specialization' });
        }

        const password = randomBytes(32).toString('hex');
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name: registration.name,
            email: registration.email,
            password: hashedPassword,
            role: req.body.role || 'student',
            branch: branch._id,
            status: 'pending'
        });

        res.status(201).json({
            message: 'Registration successful. Pending approval.',
            user: { id: user._id, email: user.email, name: user.name, role: user.role, status: user.status }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ error: 'An account with this email already exists. Please sign in instead.' });
        }
        next(error);
    }
};

export const logout = async (req, res, next) => {
    try {
        res.clearCookie('refreshToken', getCookieOptions()); // set by older versions
        res.clearCookie('accessToken', getCookieOptions());
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        next(error);
    }
};

export const me = async (req, res, next) => {
    try {
        const token = signAccessToken(req.user);
        await req.user.populate?.('branch', 'name code');
        res.json({ user: req.user, token });
    } catch (error) {
        next(error);
    }
};
