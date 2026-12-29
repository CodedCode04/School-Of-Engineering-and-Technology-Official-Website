import express from 'express';

// Controllers
import { createEnquiry, getEnquiries, updateEnquiryStatus } from '../controllers/enquiry.controller.js';
import { login, googleLogin, registerGoogleUser, register, logout, me, changePassword, confirmEmail, resendConfirmation } from '../controllers/auth.controller.js';
import { uploadSingle } from '../controllers/upload.controller.js';
import { getProfile, submitProfile } from '../controllers/student.controller.js';
import { getPendingStudents, getVerifiedStudents, verifyStudent, bulkVerifyStudents } from '../controllers/staff.controller.js';
import { getUsers, updateUserStatus, updateHodVerificationScope, createTPO, deleteUser, updateChatBlock, resetPassword, waiveEmailConfirmation } from '../controllers/admin.controller.js';
import { verifyIdCard } from '../controllers/verification.controller.js';
import { subscribe } from '../controllers/newsletter.controller.js';
import { getBranches, createBranch, updateBranch, deleteBranch } from '../controllers/branch.controller.js';

// Middleware
import { authenticate, authorize, requireApproved } from '../middleware/auth.js';
import { loginLimiter, passwordLimiter, registerLimiter } from '../middleware/rate-limit.js';
import { validate } from '../middleware/validate.js';
import { verifyTurnstile } from '../middleware/turnstile.js';
import { uploadProfilePhoto } from '../middleware/upload.js';

// Validators
import {
    changePasswordSchema,
    confirmEmailSchema,
    createTpoSchema,
    enquirySchema,
    googleLoginSchema,
    googleRegistrationSchema,
    loginSchema,
    newsletterSchema,
    registerSchema,
    studentProfileSchema
} from '../utils/validators.js';
import multer from 'multer';

// Generic upload multer (memoryStorage → Supabase via uploadSingle controller)
const genericUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });


// Sub-routers
import announcementRoutes from './announcement.routes.js';
import syllabusRoutes from './syllabus.routes.js';
import auditRoutes from './audit.routes.js';
import studentPortfolioRoutes from './student-portfolio.routes.js';
import tpoRoutes from './tpo.routes.js';
import notificationRoutes from './notification.routes.js';
import chatRoutes from './chat.routes.js';
import alumniRoutes from './alumni.routes.js';

const router = express.Router();

// ── Sub-routers ──────────────────────────────────────────────────────────────
router.use('/announcements', announcementRoutes);
router.use('/syllabus', syllabusRoutes);
router.use('/audit-logs', auditRoutes);
router.use('/notifications', notificationRoutes);
router.use('/chat', chatRoutes);
router.use('/alumni', alumniRoutes);

// ── Public read-only routes ───────────────────────────────────────────────────
router.get('/branches', getBranches);
router.get('/verify/:code', verifyIdCard);

// ── Public form submissions (Turnstile protected) ────────────────────────────
router.post('/enquiries', verifyTurnstile, validate(enquirySchema), createEnquiry);
router.post('/newsletter', verifyTurnstile, validate(newsletterSchema), subscribe);

// ── Auth Routes ───────────────────────────────────────────────────────────────
router.post('/auth/register', registerLimiter, uploadProfilePhoto.single('photo'), validate(registerSchema), register);
router.post('/auth/login',    loginLimiter, validate(loginSchema),    login);
router.post('/auth/google',   validate(googleLoginSchema), googleLogin);
router.post('/auth/google/register', registerLimiter, uploadProfilePhoto.single('photo'), validate(googleRegistrationSchema), registerGoogleUser);
router.post('/auth/confirm-email', validate(confirmEmailSchema), confirmEmail);
router.post('/auth/resend-confirmation', loginLimiter, validate(loginSchema), resendConfirmation);
router.post('/auth/logout',   logout);
router.get('/auth/me',        authenticate, me);
router.post('/auth/password', authenticate, passwordLimiter, validate(changePasswordSchema), changePassword);

// ── Student Routes ────────────────────────────────────────────────────────────
const studentRouter = express.Router();
studentRouter.use(authenticate, authorize('student'));
studentRouter.get('/profile', getProfile);
studentRouter.post('/profile', uploadProfilePhoto.single('photo'), validate(studentProfileSchema), submitProfile);
router.use('/student', studentRouter);
router.use('/student/portfolio', studentPortfolioRoutes);

// ── Staff Routes (Admin & HOD) ────────────────────────────────────────────────
const staffRouter = express.Router();
staffRouter.use(authenticate, requireApproved, authorize('admin', 'hod'));
staffRouter.get('/students/pending', getPendingStudents);
staffRouter.get('/students/verified', getVerifiedStudents);
staffRouter.put('/students/bulk-verify', bulkVerifyStudents);
staffRouter.put('/students/:id/verify', verifyStudent);
router.use('/staff', staffRouter);

// ── Admin Protected Routes ────────────────────────────────────────────────────
const adminRouter = express.Router();
adminRouter.use(authenticate, authorize('admin'));

adminRouter.post('/uploads', genericUpload.single('file'), uploadSingle);
adminRouter.get('/enquiries', getEnquiries);
adminRouter.put('/enquiries/:id/status', updateEnquiryStatus);

// User management
adminRouter.get('/users',                  getUsers);
adminRouter.put('/users/:id/status',       updateUserStatus);
adminRouter.put('/users/:id/verification-scope', updateHodVerificationScope);
adminRouter.put('/users/:id/chat-block',   updateChatBlock);
adminRouter.post('/users/:id/reset-password', resetPassword);
adminRouter.post('/users/:id/waive-email', waiveEmailConfirmation);
adminRouter.delete('/users/:id',           deleteUser);
adminRouter.post('/users/tpo',             validate(createTpoSchema), createTPO);

// Branch management
adminRouter.post('/branches',      createBranch);
adminRouter.put('/branches/:id',   updateBranch);
adminRouter.delete('/branches/:id', deleteBranch);

router.use('/admin', adminRouter);

// ── TPO Routes ────────────────────────────────────────────────────────────────
router.use('/tpo', tpoRoutes);

export default router;
