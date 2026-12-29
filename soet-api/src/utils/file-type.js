import { httpError } from './http-error.js';

const startsWith = (...bytes) => (buffer) => bytes.every((byte, i) => buffer[i] === byte);
const textAt = (text, at) => (buffer) => buffer.subarray(at, at + text.length).toString('latin1') === text;

// What the first bytes of a real file of each type look like.
const SIGNATURES = {
    'image/jpeg': startsWith(0xff, 0xd8, 0xff),
    'image/png': startsWith(0x89, 0x50, 0x4e, 0x47),
    'image/gif': textAt('GIF8', 0),
    'image/webp': (buffer) => textAt('RIFF', 0)(buffer) && textAt('WEBP', 8)(buffer),
    'application/pdf': (buffer) => buffer.subarray(0, 1024).includes('%PDF-'),
    'video/mp4': textAt('ftyp', 4),
    'application/msword': startsWith(0xd0, 0xcf, 0x11, 0xe0),
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': startsWith(0x50, 0x4b, 0x03, 0x04)
};

/** The browser only claims a file type. Refuse files whose content is something else. */
export const assertFileContent = ({ buffer, mimetype }) => {
    if (!SIGNATURES[mimetype]?.(buffer)) {
        throw httpError(400, 'This file is damaged or is not the type its name says');
    }
};
