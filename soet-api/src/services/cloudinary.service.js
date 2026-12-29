/**
 * cloudinary.service.js
 * Cloudinary helper — used for all photo/image uploads.
 *
 * REQUIRED ENV VARS:
 *   CLOUDINARY_CLOUD_NAME
 *   CLOUDINARY_API_KEY
 *   CLOUDINARY_API_SECRET
 *
 * Usage pattern:
 *   const { url, publicId } = await uploadImage(req.file, 'profiles');
 *   // store url in DB, publicId for future deletion
 */
import { v2 as cloudinary } from 'cloudinary';
import { assertFileContent } from '../utils/file-type.js';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
});

/**
 * Upload an image buffer to Cloudinary.
 * Works with multer memoryStorage (req.file.buffer).
 *
 * @param {object} file           – multer file object (req.file)
 * @param {Buffer} file.buffer    – raw file buffer
 * @param {string} file.mimetype  – e.g. 'image/jpeg'
 * @param {string} folder         – Cloudinary folder: 'profiles' | 'alumni' | 'achievements'
 * @returns {Promise<{ url: string, publicId: string }>}
 */
export const uploadImage = async (file, folder = 'general') => {
    assertFileContent(file);
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: `soet/${folder}`,
                resource_type: 'auto',
                // Auto quality + format optimization
                quality: 'auto',
                fetch_format: 'auto',
                // Moderate face area to keep profile photos focused
                ...(folder === 'profiles' || folder === 'alumni'
                    ? { transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }] }
                    : {})
            },
            (error, result) => {
                if (error) return reject(new Error(`Cloudinary upload failed: ${error.message}`));
                resolve({ url: result.secure_url, publicId: result.public_id });
            }
        );
        uploadStream.end(file.buffer);
    });
};

/**
 * Upload any file (PDF, image) buffer to Cloudinary as a raw resource.
 * Used for resumes and certificates where transformation is not needed.
 *
 * @param {object} file           – multer file object (req.file)
 * @param {string} folder         – Cloudinary folder: 'resumes' | 'certificates'
 * @returns {Promise<{ url: string, publicId: string }>}
 */
export const uploadRawFile = (file, folder = 'documents') => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: `soet/${folder}`,
                resource_type: 'raw'   // PDFs and non-image files
            },
            (error, result) => {
                if (error) return reject(new Error(`Cloudinary upload failed: ${error.message}`));
                resolve({ url: result.secure_url, publicId: result.public_id });
            }
        );
        uploadStream.end(file.buffer);
    });
};

/**
 * Delete a file from Cloudinary by its publicId.
 * Silently ignores errors so callers can fire-and-forget.
 *
 * @param {string} publicId        – e.g. "soet/profiles/abc123"
 * @param {'image'|'raw'} [resourceType='image']
 */
export const deleteCloudinaryFile = async (publicId, resourceType = 'image') => {
    if (!publicId) return;
    try {
        await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    } catch (error) {
        console.error(`Cloudinary cleanup failed for ${publicId}:`, error.message);
    }
};

/** Delete a file from Cloudinary by the URL stored in the database. */
export const deleteCloudinaryUrl = async (url) => {
    const match = /^https:\/\/res\.cloudinary\.com\/[^/]+\/(image|raw)\/upload\/(?:v\d+\/)?(soet\/.+)$/.exec(url || '');
    if (!match) return;
    const [, resourceType, path] = match;
    // The ID of an image has no file extension; the ID of a raw file includes it.
    const publicId = decodeURIComponent(resourceType === 'image' ? path.replace(/\.[^./]+$/, '') : path);
    await deleteCloudinaryFile(publicId, resourceType);
};
