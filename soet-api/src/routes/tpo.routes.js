import express from 'express';
import { confirmAcademicRecord, confirmPlacement, getStudents, getStudentDetails } from '../controllers/tpo.controller.js';
import { validate } from '../middleware/validate.js';
import { placementCheckSchema } from '../utils/validators.js';
import { authenticate, authorize, requireApproved } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate, requireApproved, authorize('tpo', 'admin', 'hod')); // an HOD sees only their own branch

router.get('/students', getStudents);
router.get('/students/:userId', getStudentDetails);
router.put('/students/:userId/placement', validate(placementCheckSchema), confirmPlacement);
router.put('/students/:userId/academics/:recordId', validate(placementCheckSchema), confirmAcademicRecord);

export default router;
