import { readToken, resolveSession } from '../utils/session.js';

export const authenticate = async (req, res, next) => {
    const token = readToken(req);
    if (!token) {
        return res.status(401).json({ error: 'Unauthorized: Missing token' });
    }

    try {
        const { user, session } = await resolveSession(token);
        if (user.status === 'blocked') {
            return res.status(403).json({ error: 'Forbidden: User is blocked' });
        }
        // Until a temporary password is replaced, only the login and password routes work.
        if (user.mustChangePassword && !req.originalUrl.startsWith('/api/auth/')) {
            return res.status(403).json({ error: 'Choose your own password first', code: 'PASSWORD_CHANGE_REQUIRED' });
        }
        req.user = user;
        req.session = session;
    } catch {
        return res.status(401).json({ error: 'Unauthorized: Token expired or invalid' });
    }
    next();
};

export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
        }
        next();
    };
};

export const requireApproved = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        return next();
    }
    
    if (!req.user || req.user.status !== 'approved') {
        return res.status(403).json({ error: 'Forbidden: Account pending approval or rejected' });
    }
    next();
};

export const verifyAdmin = [authenticate, authorize('admin')];

/**
 * optionalAuth – parses the JWT if present but NEVER rejects the request.
 * Sets req.user if the token is valid; otherwise continues as unauthenticated.
 * Use on public routes that have role-dependent behaviour (e.g. admin sees all, visitors see subset).
 */
export const optionalAuth = async (req, res, next) => {
    const token = readToken(req);
    if (token) {
        try {
            const { user, session } = await resolveSession(token);
            if (user.status !== 'blocked') {
                req.user = user;
                req.session = session;
            }
        } catch {
            // Invalid / expired token – treat as unauthenticated, do not reject
        }
    }
    next();
};
