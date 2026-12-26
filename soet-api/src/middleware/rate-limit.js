import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { verifyAccessToken } from '../utils/access-token.js';

const WINDOW_MS = 15 * 60 * 1000;
const isDevelopment = () => process.env.NODE_ENV === 'development';
const isLocal = (req) => req.ip === '127.0.0.1' || req.ip === '::1';

const signedInUserId = (req) => {
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : req.cookies?.accessToken;
    if (!token) return null;
    try {
        return verifyAccessToken(token).id;
    } catch {
        return null;
    }
};

// A whole campus can share one IP address, so signed-in people are counted one
// by one. Only visitors who are not signed in are counted by address.
const identify = (req) => {
    if (req.rateLimitId === undefined) req.rateLimitId = signedInUserId(req);
    return req.rateLimitId;
};
const byUserOrIp = (req) => identify(req) ? `user:${identify(req)}` : `ip:${ipKeyGenerator(req.ip)}`;

const createLimiter = (options) => rateLimit({
    windowMs: WINDOW_MS,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => isDevelopment() || isLocal(req),
    keyGenerator: byUserOrIp,
    ...options
});

export const globalLimiter = createLimiter({
    limit: (req) => identify(req) ? 1000 : 3000,
    message: { error: 'Too many requests, please try again later.' }
});

export const postLimiter = createLimiter({
    limit: (req) => identify(req) ? 150 : 300,
    message: { error: 'Too many submission attempts, please try again later.' }
});

/** Slows password guessing: 10 failed logins per account and address. */
export const loginLimiter = createLimiter({
    limit: 10,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)}:${String(req.body?.email).toLowerCase()}`,
    message: { error: 'Too many failed logins for this account. Try again in 15 minutes.' }
});
