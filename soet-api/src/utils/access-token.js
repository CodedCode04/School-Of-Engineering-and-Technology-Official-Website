import jwt from 'jsonwebtoken';

const PURPOSE = 'access';

export const signAccessToken = (user) => jwt.sign(
    { id: user._id, email: user.email, role: user.role, name: user.name, purpose: PURPOSE },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: '1h' }
);

/** Throws unless the token is an unexpired access token. */
export const verifyAccessToken = (token) => {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (decoded.purpose !== PURPOSE) throw new Error('Not an access token');
    return decoded;
};
