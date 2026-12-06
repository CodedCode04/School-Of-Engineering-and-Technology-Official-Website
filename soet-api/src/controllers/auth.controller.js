import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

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
    } catch (error) {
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
