import mongoose from 'mongoose';

// Sessions that were logged out. Entries disappear once the session would have ended anyway.
const revokedSessionSchema = new mongoose.Schema({
    sid: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } }
});

export default mongoose.model('RevokedSession', revokedSessionSchema);
