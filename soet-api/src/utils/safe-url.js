import { httpError } from './http-error.js';

/**
 * Normalise a link typed by a user. Adds https:// when the scheme is missing
 * and rejects everything except web links, such as javascript: URLs.
 */
export const toWebUrl = (value, label = 'Link') => {
    const text = typeof value === 'string' ? value.trim() : '';
    if (!text) return '';

    const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(text) && !/^[^/:]+\.[^/:]+:\d+/.test(text);
    const candidate = hasScheme ? text : `https://${text}`;
    if (/^https?:\/\//i.test(candidate) && URL.canParse(candidate)) return candidate;
    throw httpError(400, `${label} must be a web address like https://example.com`);
};
