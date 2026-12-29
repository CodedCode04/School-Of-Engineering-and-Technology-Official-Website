import StudentProfile from '../models/StudentProfile.js';
import AcademicRecord from '../models/AcademicRecord.js';
import Achievement from '../models/Achievement.js';
import { createAuditLog } from '../utils/audit.js';
import { canHodAccessBranch, isBranchScopedHod } from '../utils/studentVerificationScope.js';
import { updateProfileCurrentCgpa, withFileLinks } from './student-portfolio.controller.js';
import { escapeRegex, getPagination } from '../utils/pagination.js';

export const getStudents = async (req, res, next) => {
    try {
        const { 
            page = 1, 
            limit = 10, 
            sort = 'name', 
            order = 'asc',
            search,
            branch,
            currentYear,
            semester,
            sessionBatch,
            minCgpa,
            maxCgpa,
            placementStatus,
            hasInternship,
            achievementCategory
        } = req.query;

        let query = { verificationStatus: 'verified' };

        if (search) {
            query.$or = [
                    { name: { $regex: escapeRegex(search), $options: 'i' } },
                    { enrollmentNo: { $regex: escapeRegex(search), $options: 'i' } },
                    { email: { $regex: escapeRegex(search), $options: 'i' } },
                    { skills: { $regex: escapeRegex(search), $options: 'i' } }
            ];
        }

        if (branch) query.branch = branch;
        if (isBranchScopedHod(req.user)) query.branch = req.user.branch;
        if (currentYear) query.currentYear = currentYear;
        if (semester) query.semester = semester;
        if (sessionBatch) query.sessionBatch = sessionBatch;
        if (placementStatus) query.placementStatus = placementStatus;
        
        if (minCgpa || maxCgpa) {
            query.currentCgpa = {};
            if (minCgpa) query.currentCgpa.$gte = parseFloat(minCgpa);
            if (maxCgpa) query.currentCgpa.$lte = parseFloat(maxCgpa);
        }

        if (hasInternship === 'true') {
            query['internships.0'] = { $exists: true };
        } else if (hasInternship === 'false') {
            query['internships'] = { $size: 0 };
        }

        // If filtering by achievement category, we first need to find students who have it
        if (achievementCategory) {
            const achs = await Achievement.find({ category: achievementCategory }).select('student');
            const studentIds = achs.map(a => a.student);
            
            if (query.user) {
                query.user.$in = query.user.$in ? query.user.$in.filter(id => studentIds.some(sid => sid.equals(id))) : studentIds;
            } else {
                query.user = { $in: studentIds };
            }
        }

        const { page: safePage, limit: safeLimit, skip } = getPagination(req.query, 10);
        const allowedSortFields = new Set(['name', 'createdAt', 'currentCgpa', 'enrollmentNo']);
        const safeSort = allowedSortFields.has(sort) ? sort : 'name';
        const sortObj = { [safeSort]: order === 'desc' ? -1 : 1, _id: 1 };

        const students = await StudentProfile.find(query)
            .select('-resumeFile -verificationCode')
            .populate('branch', 'name code')
            .populate('user', 'email')
            .sort(sortObj)
            .skip(skip)
            .limit(safeLimit);

        const total = await StudentProfile.countDocuments(query);

        res.json({
            data: students,
            pagination: {
                total,
                page: safePage,
                limit: safeLimit,
                pages: Math.ceil(total / safeLimit)
            }
        });
    } catch (error) {
        next(error);
    }
};

/** The verified profile of a student this user may see, or null. */
const findVisibleProfile = async (user, studentId) => {
    const profile = await StudentProfile.findOne({ user: studentId, verificationStatus: 'verified' }).populate('branch');
    return profile && canHodAccessBranch(user, profile.branch) ? profile : null;
};

export const getStudentDetails = async (req, res, next) => {
    try {
        const studentId = req.params.userId; // user _id
        
        const profile = await findVisibleProfile(req.user, studentId);
        if (!profile) return res.status(404).json({ error: 'Student not found or not verified' });

        const academics = await AcademicRecord.find({ student: studentId }).sort({ semester: 1 });
        const achievements = await Achievement.find({ student: studentId }).sort({ date: -1 });

        res.json(await withFileLinks({ profile, academics, achievements }));
    } catch (error) {
        next(error);
    }
};

/** Staff confirm that the placement a student entered is true. */
export const confirmPlacement = async (req, res, next) => {
    try {
        const profile = await findVisibleProfile(req.user, req.params.userId);
        if (!profile) return res.status(404).json({ error: 'Student not found or not verified' });

        profile.placementChecked = req.body.confirmed;
        await profile.save();
        await createAuditLog(req.user._id, 'UPDATE', 'StudentProfile', profile._id, null, { name: profile.name, placementStatus: profile.placementStatus, placementChecked: profile.placementChecked });
        res.json({ placementChecked: profile.placementChecked });
    } catch (error) {
        next(error);
    }
};

/** Staff confirm that a semester result matches the official result sheet. */
export const confirmAcademicRecord = async (req, res, next) => {
    try {
        const { userId, recordId } = req.params;
        const profile = await findVisibleProfile(req.user, userId);
        if (!profile) return res.status(404).json({ error: 'Student not found or not verified' });

        const record = await AcademicRecord.findOne({ _id: recordId, student: userId });
        if (!record) return res.status(404).json({ error: 'Record not found' });

        record.checkedAt = req.body.confirmed ? new Date() : undefined;
        record.checkedBy = req.body.confirmed ? req.user._id : undefined;
        await record.save();
        await updateProfileCurrentCgpa(userId);
        await createAuditLog(req.user._id, 'UPDATE', 'AcademicRecord', record._id, null, { name: profile.name, semester: record.semester, cgpa: record.cgpa, checked: req.body.confirmed });
        res.json(record);
    } catch (error) {
        next(error);
    }
};
