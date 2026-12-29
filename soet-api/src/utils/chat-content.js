const MAX_MESSAGE_LENGTH = 4000;

export const chatFolder = (userId) => `chat/${userId}`;

// Chat files are uploaded through /api/chat/upload into the sender's own folder.
// Anything else could be a javascript: link, or another person's private file.
const isOwnUpload = (value, userId) => {
    const folder = `private:${chatFolder(userId)}/`;
    return value.startsWith(folder) && /^\d{4}\/[\w-]+\.\w+$/.test(value.slice(folder.length));
};

/** Validate a chat message. Returns { text, attachment } or { error }. */
export const parseChatContent = ({ text, attachment } = {}, userId) => {
    const cleanText = typeof text === 'string' ? text.trim() : '';
    if (!cleanText && !attachment) return { error: 'Message content is required' };
    if (cleanText.length > MAX_MESSAGE_LENGTH) {
        return { error: `Messages can have at most ${MAX_MESSAGE_LENGTH} characters` };
    }
    if (attachment && (typeof attachment !== 'string' || !isOwnUpload(attachment, userId))) {
        return { error: 'Invalid attachment' };
    }
    return { text: cleanText, attachment: attachment || undefined };
};
