import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';

const PURPOSE = 'access';

/** A session can be renewed while it is in use, but never for longer than this. */
export const MAX_SESSION_SECONDS = 7 * 24 * 60 * 60;

export const newSession = () => ({ sid: randomUUID(), start: Math.floor(Date.now() / 1000) });

export const signAccessToken = (user, session = newSession()) => jwt.sign(
    {
        id: user._id, email: user.email, role: user.role, name: user.name, purpose: PURPOSE,
        sid: session.sid, start: session.start, version: user.tokenVersion || 0
    },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: '1h' }
);

/** Throws unless the token is an unexpired access token. */
export const verifyAccessToken = (token) => {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (decoded.purpose !== PURPOSE || !decoded.sid) throw new Error('Not an access token');
    if (!(decoded.start + MAX_SESSION_SECONDS > Date.now() / 1000)) throw new Error('Session is too old');
    return decoded;
};
