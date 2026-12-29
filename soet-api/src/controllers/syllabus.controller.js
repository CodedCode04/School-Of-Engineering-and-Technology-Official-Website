import Syllabus from '../models/Syllabus.js';
import { uploadFile, deleteFile } from '../services/supabase.service.js';
import { createAuditLog } from '../utils/audit.js';

// An HOD manages the syllabus of their own branch only.
const canEditBranch = (user, branch) => user.role === 'admin' ||
    (Boolean(user.branch) && user.branch.toString() === branch?.toString());
const BRANCH_ERROR = { error: 'You can change the syllabus of your own branch only' };

// GET: Students/Teachers (own branch), Admin/HOD (all or specific)
export const getSyllabi = async (req, res, next) => {
    try {
        const { branch, semester, subjectCode } = req.query;
        let query = {};

        if (req.user.role === 'student' || req.user.role === 'teacher') {
            if (!req.user.branch) {
                return res.status(403).json({ error: 'User does not have a branch assigned' });
            }
            query.branch = req.user.branch;
            if (semester) query.semester = semester;
            if (subjectCode) query.subjectCode = subjectCode;
        } else {
            if (branch) query.branch = branch;
            if (semester) query.semester = semester;
            if (subjectCode) query.subjectCode = subjectCode;
        }

        const syllabi = await Syllabus.find(query)
            .populate('branch', 'name code')
            .populate('uploadedBy', 'name role');
        res.json(syllabi);
    } catch (error) {
        next(error);
    }
};

export const createSyllabus = async (req, res, next) => {
    try {
        if (req.user.role !== 'admin' && !(req.user.role === 'hod' && req.user.status === 'approved')) {
            return res.status(403).json({ error: 'Not authorized to add syllabus' });
        }

        if (!req.file) {
            return res.status(400).json({ error: 'Syllabus PDF file is required' });
        }

        const { branch, semester, subjectName, subjectCode, content } = req.body;
        if (!canEditBranch(req.user, branch)) return res.status(403).json(BRANCH_ERROR);

        // Upload PDF to Supabase
        const { publicUrl, storageKey } = await uploadFile({
            buffer: req.file.buffer,
            mimetype: req.file.mimetype,
            originalname: req.file.originalname,
            folder: 'syllabus'
        });

        const syllabus = new Syllabus({
            branch,
            semester,
            subjectName,
            subjectCode,
            content,
            file: publicUrl,      // public Supabase URL
            storageKey,           // kept for deletion
            uploadedBy: req.user._id
        });

        await syllabus.save();

        await createAuditLog(
            req.user._id,
            'CREATE',
            'Syllabus',
            syllabus._id,
            null,
            { branch, semester, subjectCode, subjectName }
        );

        res.status(201).json(syllabus);
    } catch (error) {
        next(error);
    }
};

export const updateSyllabus = async (req, res, next) => {
    try {
        if (req.user.role !== 'admin' && !(req.user.role === 'hod' && req.user.status === 'approved')) {
            return res.status(403).json({ error: 'Not authorized to update syllabus' });
        }

        const syllabus = await Syllabus.findById(req.params.id);
        if (!syllabus) return res.status(404).json({ error: 'Syllabus not found' });
        if (!canEditBranch(req.user, syllabus.branch) || !canEditBranch(req.user, req.body.branch)) {
            return res.status(403).json(BRANCH_ERROR);
        }

        const beforeSummary = {
            branch: syllabus.branch,
            semester: syllabus.semester,
            subjectCode: syllabus.subjectCode,
            subjectName: syllabus.subjectName,
            file: syllabus.file
        };

        const updates = { ...req.body };

        // Replace PDF in Supabase if a new one was uploaded
        if (req.file) {
            // Delete the old PDF
            if (syllabus.storageKey) await deleteFile(syllabus.storageKey);

            const { publicUrl, storageKey } = await uploadFile({
                buffer: req.file.buffer,
                mimetype: req.file.mimetype,
                originalname: req.file.originalname,
                folder: 'syllabus'
            });
            updates.file = publicUrl;
            updates.storageKey = storageKey;
        }

        Object.assign(syllabus, updates);
        await syllabus.save();

        const afterSummary = {
            branch: syllabus.branch,
            semester: syllabus.semester,
            subjectCode: syllabus.subjectCode,
            subjectName: syllabus.subjectName,
            file: syllabus.file
        };

        await createAuditLog(
            req.user._id,
            'UPDATE',
            'Syllabus',
            syllabus._id,
            beforeSummary,
            afterSummary
        );

        res.json(syllabus);
    } catch (error) {
        next(error);
    }
};

export const deleteSyllabus = async (req, res, next) => {
    try {
        if (req.user.role !== 'admin' && !(req.user.role === 'hod' && req.user.status === 'approved')) {
            return res.status(403).json({ error: 'Not authorized to delete syllabus' });
        }

        const syllabus = await Syllabus.findById(req.params.id);
        if (!syllabus) return res.status(404).json({ error: 'Syllabus not found' });
        if (!canEditBranch(req.user, syllabus.branch)) return res.status(403).json(BRANCH_ERROR);

        const beforeSummary = {
            branch: syllabus.branch,
            semester: syllabus.semester,
            subjectCode: syllabus.subjectCode,
            subjectName: syllabus.subjectName
        };

        // Delete PDF from Supabase
        if (syllabus.storageKey) await deleteFile(syllabus.storageKey);

        await syllabus.deleteOne();

        await createAuditLog(
            req.user._id,
            'DELETE',
            'Syllabus',
            syllabus._id,
            beforeSummary,
            null
        );

        res.json({ message: 'Syllabus deleted successfully' });
    } catch (error) {
        next(error);
    }
};
