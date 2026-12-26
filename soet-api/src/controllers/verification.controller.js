import StudentProfile from '../models/StudentProfile.js';
import { isVerificationCode, toPublicVerification } from '../utils/id-card-verification.js';

// Public: opened by scanning the QR code on the back of a student ID card.
export const verifyIdCard = async (req, res, next) => {
    try {
        res.set('Cache-Control', 'no-store');

        const { code } = req.params;
        const profile = isVerificationCode(code)
            ? await StudentProfile.findOne({ verificationCode: code })
                .populate('user', 'status')
                .populate('verifiedBy', 'role')
            : null;

        if (!profile) {
            return res.status(404).json({ error: 'No ID card matches this code' });
        }
        res.json(toPublicVerification(profile));
    } catch (error) {
        next(error);
    }
};
