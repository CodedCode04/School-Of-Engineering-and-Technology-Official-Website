import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import Branch from '../models/Branch.js';
import { getGoogleClientId } from '../utils/google-client-id.js';
import {
    signGoogleRegistrationToken,
    verifyGoogleRegistrationToken
} from '../utils/google-registration.js';

const googleClient = new OAuth2Client();

const createSession = (res, user) => {
    const token = jwt.sign(
        { id: user._id, email: user.email, role: user.role, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );

    const refreshToken = jwt.sign(
        { id: user._id, name: user.name, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );

    const isProduction = process.env.NODE_ENV === 'production';
    const cookieOptions = {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax'
    };

    res.cookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.cookie('accessToken', token, { ...cookieOptions, maxAge: 60 * 60 * 1000 });

    res.json({
        token,
        user: { id: user._id, email: user.email, name: user.name, role: user.role, status: user.status }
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

<<<<<<< HEAD
        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role, name: user.name },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        const refreshToken = jwt.sign(
            { id: user._id, name: user.name, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        const isProduction = process.env.NODE_ENV === 'production';
        const cookieOptions = {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? 'none' : 'lax'
        };

        res.cookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
        res.cookie('accessToken', token, { ...cookieOptions, maxAge: 60 * 60 * 1000 });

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
=======
        createSession(res, user);
>>>>>>> eaa9ce5b480fdd11ad72b7d100ccbdc8b90b58e6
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
        if (user && user.role !== 'student') {
            return res.status(403).json({
                error: 'Google Sign-In is only available for student accounts. Please use your portal credentials.'
            });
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

        createSession(res, user);
    } catch (error) {
        next(error);
    }
};

export const registerGoogleStudent = async (req, res, next) => {
    let registration;
    try {
        registration = verifyGoogleRegistrationToken(req.body.registrationToken);
    } catch {
        return res.status(401).json({ error: 'Google registration session expired or is invalid. Please sign up with Google again.' });
    }

    if (
        registration.purpose !== 'google-student-registration' ||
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
            if (existingUser.role !== 'student') {
                return res.status(403).json({
                    error: 'Google Sign-In is only available for student accounts. Please use your portal credentials.'
                });
            }
            return res.status(409).json({ error: 'A student account with this email already exists. Please sign in instead.' });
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
            role: 'student',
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
        res.clearCookie('refreshToken');
        res.clearCookie('accessToken');
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        next(error);
    }
};

export const me = async (req, res, next) => {
    try {
        const token = jwt.sign(
            { id: req.user._id, email: req.user.email, role: req.user.role, name: req.user.name },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        res.json({ user: req.user, token });
    } catch (error) {
        next(error);
    }
};
