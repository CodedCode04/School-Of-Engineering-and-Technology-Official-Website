import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const isProduction = process.env.NODE_ENV === 'production';

const getCookieOptions = (maxAge) => ({
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
    maxAge
});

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

        res.status(201).json({
            message: 'Registration successful. Pending approval.',
            user: { id: user._id, email: user.email, role: user.role, status: user.status }
        });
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

        // Access token (1 hour)
        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role, name: user.name, type: 'access' },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        // Refresh token (7 days)
        const refreshToken = jwt.sign(
            { id: user._id, type: 'refresh' },
            process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.cookie('refreshToken', refreshToken, getCookieOptions(7 * 24 * 60 * 60 * 1000));
        res.cookie('accessToken', token, getCookieOptions(60 * 60 * 1000));

        res.json({
            token,
            user: { id: user._id, email: user.email, name: user.name, role: user.role, status: user.status }
        });
    } catch (error) {
        next(error);
    }
};

export const refresh = async (req, res, next) => {
    try {
        const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
        if (!incomingRefreshToken) {
            return res.status(401).json({ error: 'Refresh token missing' });
        }

        let decoded;
        try {
            decoded = jwt.verify(
                incomingRefreshToken,
                process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
            );
        } catch (err) {
            return res.status(401).json({ error: 'Invalid or expired refresh token' });
        }

        // Token type confusion protection
        if (decoded.type && decoded.type !== 'refresh') {
            return res.status(401).json({ error: 'Invalid token type' });
        }

        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
            return res.status(401).json({ error: 'User no longer exists' });
        }

        if (user.status === 'blocked') {
            return res.status(403).json({ error: 'Account is blocked' });
        }

        // Issue new access token (1 hour)
        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role, name: user.name, type: 'access' },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.cookie('accessToken', token, getCookieOptions(60 * 60 * 1000));

        res.json({
            token,
            user: { id: user._id, email: user.email, name: user.name, role: user.role, status: user.status }
        });
    } catch (error) {
        next(error);
    }
};

export const logout = async (req, res, next) => {
    try {
        const clearOptions = {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? 'none' : 'lax',
            path: '/'
        };
        res.clearCookie('refreshToken', clearOptions);
        res.clearCookie('accessToken', clearOptions);
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        next(error);
    }
};

export const me = async (req, res, next) => {
    try {
        const token = jwt.sign(
            { id: req.user._id, email: req.user.email, role: req.user.role, name: req.user.name, type: 'access' },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.cookie('accessToken', token, getCookieOptions(60 * 60 * 1000));
        res.json({ user: req.user, token });
    } catch (error) {
        next(error);
    }
};
