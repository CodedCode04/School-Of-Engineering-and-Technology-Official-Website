/**
 * Files only signed-in people may open: resumes, certificates and chat
 * attachments. They live in a private Supabase bucket. The database stores
 * "private:<key>", and the API turns that into a link that expires.
 */
import { BUCKET, deleteFile, getSupabaseClient, uploadFile } from './supabase.service.js';
import { deleteCloudinaryUrl } from './cloudinary.service.js';

const PREFIX = 'private:';
const PRIVATE_BUCKET = process.env.SUPABASE_PRIVATE_BUCKET || `${BUCKET}-private`;
const LINK_SECONDS = 60 * 60;

let bucketReady;
const ensurePrivateBucket = () => {
    bucketReady ??= (async () => {
        const { storage } = getSupabaseClient();
        const { data } = await storage.getBucket(PRIVATE_BUCKET);
        if (data?.public) throw new Error(`Storage bucket "${PRIVATE_BUCKET}" must be private`);
        if (data) return;
        const { error } = await storage.createBucket(PRIVATE_BUCKET, { public: false });
        if (error && !/exist/i.test(error.message)) throw new Error(`Could not create the private bucket: ${error.message}`);
    })().catch((error) => {
        bucketReady = undefined; // try again on the next upload
        throw error;
    });
    return bucketReady;
};

/** Upload a multer file and return the reference to store in the database. */
export const uploadPrivateFile = async (file, folder) => {
    await ensurePrivateBucket();
    const { storageKey } = await uploadFile({
        buffer: file.buffer,
        mimetype: file.mimetype,
        originalname: file.originalname,
        folder,
        bucket: PRIVATE_BUCKET
    });
    return `${PREFIX}${storageKey}`;
};

/** A link that works for a limited time. Addresses of older public files are returned as they are. */
export const toFileLink = async (stored, seconds = LINK_SECONDS) => {
    if (!stored?.startsWith(PREFIX)) return stored;
    try {
        const { data, error } = await getSupabaseClient().storage
            .from(PRIVATE_BUCKET)
            .createSignedUrl(stored.slice(PREFIX.length), seconds);
        if (error) throw error;
        return data.signedUrl;
    } catch (error) {
        console.error(`Could not sign ${stored}:`, error.message);
        return null;
    }
};

/** Delete a stored file, wherever it was kept. */
export const deleteStoredFile = async (stored) => {
    if (!stored) return;
    try {
        if (stored.startsWith(PREFIX)) {
            await deleteFile(stored.slice(PREFIX.length), PRIVATE_BUCKET);
            return;
        }
        const publicFolder = `/storage/v1/object/public/${BUCKET}/`;
        const at = stored.indexOf(publicFolder);
        if (at > 0) await deleteFile(decodeURIComponent(stored.slice(at + publicFolder.length)));
        else await deleteCloudinaryUrl(stored);
    } catch (error) {
        console.error(`File cleanup failed for ${stored}:`, error.message);
    }
};
