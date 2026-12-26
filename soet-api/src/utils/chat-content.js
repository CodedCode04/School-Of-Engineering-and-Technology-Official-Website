const MAX_MESSAGE_LENGTH = 4000;

// Chat files are uploaded through /api/chat/upload, so a valid attachment is
// always a public URL from our own storage. Anything else could be a
// javascript: link or a phishing page.
const isOwnUpload = (value) => {
    const base = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
    return Boolean(base) && value.startsWith(`${base}/storage/v1/object/public/`);
};

/** Validate a chat message. Returns { text, attachment } or { error }. */
export const parseChatContent = ({ text, attachment } = {}) => {
    const cleanText = typeof text === 'string' ? text.trim() : '';
    if (!cleanText && !attachment) return { error: 'Message content is required' };
    if (cleanText.length > MAX_MESSAGE_LENGTH) {
        return { error: `Messages can have at most ${MAX_MESSAGE_LENGTH} characters` };
    }
    if (attachment && (typeof attachment !== 'string' || !isOwnUpload(attachment))) {
        return { error: 'Invalid attachment' };
    }
    return { text: cleanText, attachment: attachment || undefined };
};
