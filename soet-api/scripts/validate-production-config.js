import 'dotenv/config';
import { URL } from 'node:url';

const required = [
    'MONGODB_URI',
    'JWT_SECRET',
    'CLIENT_ORIGINS',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
    'SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'SUPABASE_BUCKET'
];

const missing = required.filter((name) => !process.env[name]?.trim());
const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim() || process.env.VITE_GOOGLE_CLIENT_ID?.trim();
const warnings = [];

if (!googleClientId) {
    missing.push('GOOGLE_CLIENT_ID (or VITE_GOOGLE_CLIENT_ID)');
}

if (missing.length > 0) {
    console.error(`Missing production variables: ${missing.join(', ')}`);
    process.exit(1);
}

const uri = process.env.MONGODB_URI.trim();
if (/<user>|<password>|<cluster>|your_|example|placeholder/i.test(uri)) {
    console.error('MONGODB_URI still contains placeholder values.');
    process.exit(1);
}

try {
    const parsed = new URL(uri);
    if (!['mongodb:', 'mongodb+srv:'].includes(parsed.protocol)) {
        throw new Error('unsupported protocol');
    }
} catch {
    console.error('MONGODB_URI is not a valid MongoDB connection string.');
    process.exit(1);
}

if (process.env.JWT_SECRET.length < 32 || /dev|test|your_|change|example/i.test(process.env.JWT_SECRET)) {
    console.error('JWT_SECRET must be a unique production secret of at least 32 characters.');
    process.exit(1);
}

const origins = process.env.CLIENT_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean);
if (origins.length === 0 || origins.some((origin) => origin === '*' || !/^https:\/\//.test(origin))) {
    console.error('CLIENT_ORIGINS must contain exact HTTPS production origins and no wildcard.');
    process.exit(1);
}

if (/your_|test|example|0000000000000000000000000000000/i.test(process.env.TURNSTILE_SECRET_KEY || '')) {
    warnings.push('TURNSTILE_SECRET_KEY is missing or appears to be a test key.');
}

if (!process.env.RESEND_API_KEY?.trim() || !process.env.EMAIL_FROM?.trim()) {
    warnings.push('RESEND_API_KEY or EMAIL_FROM is missing, so new accounts are not asked to confirm their email.');
}

if (warnings.length > 0) {
    warnings.forEach((warning) => console.warn(`WARNING: ${warning}`));
}

console.log('Production configuration checks passed.');
