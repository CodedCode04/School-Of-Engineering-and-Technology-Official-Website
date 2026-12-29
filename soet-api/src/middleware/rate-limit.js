import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { verifyAccessToken } from '../utils/access-token.js';
import { readToken } from '../utils/session.js';

const WINDOW_MS = 15 * 60 * 1000;
const isDevelopment = () => process.env.NODE_ENV === 'development';
const isLocal = (req) => req.ip === '127.0.0.1' || req.ip === '::1';

const signedInUserId = (req) => {
    const token = readToken(req);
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

const accountKey = (req) => String(req.body?.email).trim().toLowerCase();

/**
 * Slows password guessing. Only failed logins count:
 * 10 for one account from one address, 50 for one account from anywhere, and
 * 100 from one address over all accounts (a whole campus can share an address).
 */
export const loginLimiter = [
    createLimiter({
        limit: 100,
        skipSuccessfulRequests: true,
        keyGenerator: (req) => ipKeyGenerator(req.ip),
        message: { error: 'Too many failed logins from this network. Try again in 15 minutes.' }
    }),
    createLimiter({
        limit: 50,
        skipSuccessfulRequests: true,
        keyGenerator: accountKey,
        message: { error: 'Too many failed logins for this account. Try again in 15 minutes.' }
    }),
    createLimiter({
        limit: 10,
        skipSuccessfulRequests: true,
        keyGenerator: (req) => `${ipKeyGenerator(req.ip)}:${accountKey(req)}`,
        message: { error: 'Too many failed logins for this account. Try again in 15 minutes.' }
    })
];

/** Every registration can cost an email and an image upload. A campus can share an address. */
export const registerLimiter = createLimiter({
    limit: 40,
    keyGenerator: (req) => ipKeyGenerator(req.ip),
    message: { error: 'Too many registrations from this network. Try again in 15 minutes.' }
});

/** Wrong current passwords on the change-password form. */
export const passwordLimiter = createLimiter({
    limit: 10,
    skipSuccessfulRequests: true,
    message: { error: 'Too many attempts. Try again in 15 minutes.' }
});
