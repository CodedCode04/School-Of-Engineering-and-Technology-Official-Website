import express from 'express';
import multer from 'multer';
import { httpError } from '../utils/http-error.js';
import {
    getSyllabi,
    createSyllabus,
    updateSyllabus,
    deleteSyllabus
} from '../controllers/syllabus.controller.js';
import { authenticate, authorize, requireApproved } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { syllabusSchema } from '../utils/validators.js';

const router = express.Router();

// Memory storage — PDFs uploaded directly to Supabase by the controller
const pdfFilter = (req, file, cb) => {
    const isPdf = file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');
    if (isPdf) {
        // Some browsers send PDFs with a generic type, which storage would refuse.
        file.mimetype = 'application/pdf';
        cb(null, true);
    } else {
        cb(httpError(400, 'Only PDF files are allowed for syllabus uploads'), false);
    }
};

const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: pdfFilter,
    limits: { fileSize: 20 * 1024 * 1024 } // 20 MB
});

router.use(authenticate, requireApproved);

const canEdit = authorize('admin', 'hod');

// Student/Teacher — filtered to their own branch in controller. Admin/HOD — all.
router.get('/', getSyllabi);

// Admin / approved HOD write operations
router.post('/', canEdit, upload.single('file'), validate(syllabusSchema), createSyllabus);
router.put('/:id', canEdit, upload.single('file'), validate(syllabusSchema), updateSyllabus);
router.delete('/:id', canEdit, deleteSyllabus);

export default router;
