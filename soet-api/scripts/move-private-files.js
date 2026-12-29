/**
 * Moves resumes, certificates and chat files that were uploaded before private
 * storage existed into the private bucket, then deletes the public copies.
 *
 *   node scripts/move-private-files.js           lists what would move
 *   node scripts/move-private-files.js --apply   moves the files
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import path from 'node:path';
import StudentProfile from '../src/models/StudentProfile.js';
import Achievement from '../src/models/Achievement.js';
import Message from '../src/models/Message.js';
import { deleteStoredFile, uploadPrivateFile } from '../src/services/private-files.js';
import { chatFolder } from '../src/utils/chat-content.js';

const TYPES = {
    '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp',
    '.doc': 'application/msword', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
};
const SOURCES = [
    { model: StudentProfile, field: 'resumeFile', folder: () => 'resumes' },
    { model: Achievement, field: 'certificateFile', folder: () => 'certificates' },
    { model: Message, field: 'attachment', folder: (message) => chatFolder(message.sender) }
];

const download = async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`download failed with status ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    const extension = path.extname(new URL(url).pathname).toLowerCase();
    // Older resumes were stored without a file extension.
    const isPdf = buffer.subarray(0, 4).toString() === '%PDF';
    const mimetype = isPdf ? 'application/pdf' : TYPES[extension] || response.headers.get('content-type')?.split(';')[0];
    return { buffer, mimetype, originalname: `file${isPdf ? '.pdf' : extension}` };
};

const apply = process.argv.includes('--apply');
await mongoose.connect(process.env.MONGODB_URI);
let failed = 0;
for (const { model, field, folder } of SOURCES) {
    const records = await model.find({ [field]: /^https:/ });
    console.log(`${model.modelName}: ${records.length} public file(s)`);
    if (!apply) continue;

    for (const record of records) {
        const publicUrl = record[field];
        try {
            const reference = await uploadPrivateFile(await download(publicUrl), folder(record));
            // The public copy goes only after the new address is saved.
            await model.updateOne({ _id: record._id }, { $set: { [field]: reference } });
            await deleteStoredFile(publicUrl);
        } catch (error) {
            failed += 1;
            console.error(`${model.modelName} ${record._id}: ${error.message}`);
        }
    }
}
console.log(apply ? `Finished with ${failed} failure(s).` : 'Nothing was changed. Run again with --apply to move them.');
await mongoose.disconnect();
process.exitCode = failed ? 1 : 0;
