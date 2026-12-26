import express from 'express';
import { getPortfolio, updateProfileExtras, addAcademicRecord, updateAcademicRecord, deleteAcademicRecord, addAchievement, updateAchievement, deleteAchievement } from '../controllers/student-portfolio.controller.js';
import { authenticate, authorize, requireApproved } from '../middleware/auth.js';
import multer from 'multer';
import { validate } from '../middleware/validate.js';
import { academicRecordSchema, academicRecordUpdateSchema } from '../utils/validators.js';
import { httpError } from '../utils/http-error.js';

const portfolioFileFilter = (req, file, cb) => {
    const allowed = file.fieldname === 'resumeFile'
        ? ['application/pdf']
        : ['application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/webp'];

    if (allowed.includes(file.mimetype)) {
        return cb(null, true);
    }
    return cb(httpError(
        400,
        file.fieldname === 'resumeFile'
            ? 'Only PDF files are allowed for resumes'
            : 'Only PDF and image files are allowed for certificates'
    ), false);
};

// Memory storage — files streamed to Cloudinary by the controller
const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: portfolioFileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10 MB
});

const router = express.Router();
router.use(authenticate, requireApproved, authorize('student'));

router.get('/', getPortfolio);
router.put('/extras', upload.single('resumeFile'), updateProfileExtras);

router.post('/academics', validate(academicRecordSchema), addAcademicRecord);
router.put('/academics/:id', validate(academicRecordUpdateSchema), updateAcademicRecord);
router.delete('/academics/:id', deleteAcademicRecord);

router.post('/achievements', upload.single('certificateFile'), addAchievement);
router.put('/achievements/:id', upload.single('certificateFile'), updateAchievement);
router.delete('/achievements/:id', deleteAchievement);

export default router;
