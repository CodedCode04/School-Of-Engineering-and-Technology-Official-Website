import User from '../models/User.js';
import RevokedSession from '../models/RevokedSession.js';
import { MAX_SESSION_SECONDS, verifyAccessToken } from './access-token.js';

export const readToken = (req) => {
    const header = req.headers.authorization;
    return header?.startsWith('Bearer ') ? header.slice(7) : req.cookies?.accessToken;
};

/**
 * Turn a token into { user, session }. Throws when the token is invalid, was
 * logged out, or is older than the user's last password change.
 */
export const resolveSession = async (token) => {
    const { id, sid, start, version } = verifyAccessToken(token);
    const [user, revoked] = await Promise.all([
        User.findById(id).select('-password +tokenVersion'),
        RevokedSession.exists({ sid })
    ]);
    if (!user || revoked || (user.tokenVersion || 0) !== version) throw new Error('Session has ended');
    return { user, session: { sid, start } };
};

export const revokeSession = async (token) => {
    const { sid, start } = verifyAccessToken(token);
    await RevokedSession.updateOne(
        { sid },
        { $set: { expiresAt: new Date((start + MAX_SESSION_SECONDS) * 1000) } },
        { upsert: true }
    );
};
