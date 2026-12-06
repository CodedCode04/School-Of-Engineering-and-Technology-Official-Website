import jwt from 'jsonwebtoken';

const issuer = 'soet-api';
const audience = 'soet-student-registration';

export const signGoogleRegistrationToken = (profile, secret = process.env.JWT_SECRET) => jwt.sign({
    purpose: 'google-student-registration',
    googleSub: profile.sub,
    email: profile.email,
    name: profile.name,
    emailVerified: true
}, secret, {
    algorithm: 'HS256',
    expiresIn: '10m',
    issuer,
    audience
});

export const verifyGoogleRegistrationToken = (token, secret = process.env.JWT_SECRET) => jwt.verify(token, secret, {
    algorithms: ['HS256'],
    issuer,
    audience
});
