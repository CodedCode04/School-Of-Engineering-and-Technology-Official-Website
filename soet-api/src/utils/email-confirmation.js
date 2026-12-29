import jwt from 'jsonwebtoken';

const PURPOSE = 'confirm-email';
export const CONFIRMATION_HOURS = 24;

export const signConfirmationToken = (user) => jwt.sign(
    { id: user._id, email: user.email, purpose: PURPOSE },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: `${CONFIRMATION_HOURS}h` }
);

export const verifyConfirmationToken = (token) => {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (decoded.purpose !== PURPOSE) throw new Error('Not a confirmation token');
    return decoded;
};

/** Never confirmed and the link has expired: it must not keep the email or enrolment number occupied. */
export const isAbandoned = (user) => user.emailVerified === false &&
    Date.now() - user.createdAt.getTime() > CONFIRMATION_HOURS * 60 * 60 * 1000;
