import express from 'express';
import {
    getProfile, submitProfile, getDirectory,
    getJobReferrals, createJobReferral, deleteJobReferral,
    createMentorshipRequest, getMentorshipRequests, updateMentorshipRequest,
    getSuccessStories, createSuccessStory, updateSuccessStoryStatus
} from '../controllers/alumni.controller.js';
import { authenticate, authorize, requireApproved, optionalAuth } from '../middleware/auth.js';
import multer from 'multer';
import { validate } from '../middleware/validate.js';
import { alumniProfileSchema, jobReferralSchema, mentorshipSchema, successStorySchema } from '../utils/validators.js';
import { httpError } from '../utils/http-error.js';

const router = express.Router();

const imageFileFilter = (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
        return cb(null, true);
    }
    return cb(httpError(400, 'Only JPG, PNG, GIF, and WebP images are allowed'), false);
};

// Memory storage — photos uploaded directly to Supabase by the controller
const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: imageFileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5 MB
});

// Profile
router.get('/profile', authenticate, authorize('alumni'), getProfile);
router.post('/profile', authenticate, authorize('alumni'), upload.single('photo'), validate(alumniProfileSchema), submitProfile);
router.put('/profile', authenticate, authorize('alumni'), upload.single('photo'), validate(alumniProfileSchema), submitProfile);

// Directory
router.get('/directory', authenticate, requireApproved, getDirectory);

// Job Referrals
router.get('/jobs', authenticate, requireApproved, getJobReferrals);
router.post('/jobs', authenticate, authorize('alumni', 'tpo', 'admin'), requireApproved, validate(jobReferralSchema), createJobReferral);
router.delete('/jobs/:id', authenticate, authorize('alumni', 'tpo', 'admin'), requireApproved, deleteJobReferral);

// Mentorship
router.get('/mentorship', authenticate, requireApproved, getMentorshipRequests);
router.post('/mentorship', authenticate, authorize('student'), requireApproved, validate(mentorshipSchema), createMentorshipRequest);
router.put('/mentorship/:id', authenticate, authorize('alumni'), requireApproved, updateMentorshipRequest);

// Success Stories
router.get('/stories', optionalAuth, getSuccessStories);   // public (optionalAuth for admin role-check)
router.post('/stories', authenticate, authorize('alumni'), requireApproved, validate(successStorySchema), createSuccessStory);
router.put('/stories/:id/status', authenticate, authorize('admin'), updateSuccessStoryStatus);

export default router;
