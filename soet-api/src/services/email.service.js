/**
 * Sends email through Resend (https://resend.com). Without RESEND_API_KEY and
 * EMAIL_FROM, email is off and new accounts are not asked to confirm theirs.
 */
import axios from 'axios';

export const isEmailEnabled = () => Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());

const siteUrl = () => (process.env.CLIENT_URL?.trim() ||
    (process.env.NODE_ENV === 'production' ? 'https://soet.ac.in' : 'http://localhost:5173')).replace(/\/+$/, '');

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Resolves to true when Resend accepted the message. Never throws: a full quota must not break registration. */
const sendEmail = async ({ to, subject, text, html }) => {
    try {
        await axios.post('https://api.resend.com/emails', { from: process.env.EMAIL_FROM.trim(), to: [to], subject, text, html }, {
            headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`, 'User-Agent': 'soet-api/1.0' },
            timeout: 10_000
        });
        return true;
    } catch (error) {
        console.error('Email was not sent:', error.response?.status || '', error.response?.data?.name || error.message);
        return false;
    }
};

export const sendConfirmationEmail = ({ name, email }, token) => {
    // After the # so the token never reaches a server log.
    const link = `${siteUrl()}/confirm-email#${token}`;
    return sendEmail({
        to: email,
        subject: 'Confirm your email for the SoET portal',
        text: `Hello ${name},\n\nSomeone registered on the SoET portal with this email address. If it was you, open this link within 24 hours:\n\n${link}\n\nIf it was not you, ignore this email and do not open the link.`,
        html: `<p>Hello ${escapeHtml(name)},</p><p>Someone registered on the SoET portal with this email address. If it was you, confirm it within 24 hours:</p><p><a href="${escapeHtml(link)}">Confirm my email</a></p><p>If it was not you, ignore this email and do not open the link.</p>`
    });
};
