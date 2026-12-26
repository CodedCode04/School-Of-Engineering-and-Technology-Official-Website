import StudentProfile from '../models/StudentProfile.js';
import AcademicRecord from '../models/AcademicRecord.js';
import Achievement from '../models/Achievement.js';
import { uploadImage, uploadRawFile } from '../services/cloudinary.service.js';
import { httpError } from '../utils/http-error.js';
import { toWebUrl } from '../utils/safe-url.js';

// Lists arrive as JSON text because the form is sent as multipart data.
const parseList = (value, label) => {
    let list = value;
    if (typeof value === 'string') {
        try {
            list = JSON.parse(value);
        } catch {
            throw httpError(400, `${label} is not valid`);
        }
    }
    if (!Array.isArray(list)) throw httpError(400, `${label} is not valid`);
    return list;
};

export const getPortfolio = async (req, res, next) => {
    try {
        const studentId = req.user._id;
        const profile = await StudentProfile.findOne({ user: studentId });
        const academics = await AcademicRecord.find({ student: studentId }).sort({ semester: 1 });
        const achievements = await Achievement.find({ student: studentId }).sort({ date: -1 });
        
        res.json({ profile, academics, achievements });
    } catch (error) {
        next(error);
    }
};

export const updateProfileExtras = async (req, res, next) => {
    try {
        const { skills, projects, internships, placementStatus, linkedin, github } = req.body;
        
        const updates = {};
        if (skills) updates.skills = parseList(skills, 'Skills').map(skill => String(skill).trim()).filter(Boolean);
        if (projects) updates.projects = parseList(projects, 'Projects')
            .map(project => ({ ...project, link: toWebUrl(project?.link, 'Project link') }));
        if (internships) updates.internships = parseList(internships, 'Internships');
        if (placementStatus) updates.placementStatus = placementStatus;
        if (linkedin !== undefined) updates.linkedin = toWebUrl(linkedin, 'LinkedIn profile');
        if (github !== undefined) updates.github = toWebUrl(github, 'GitHub profile');

        // Upload resume to Cloudinary (raw resource — preserves PDF)
        if (req.file) {
            const { url } = await uploadRawFile(req.file, 'resumes');
            updates.resumeFile = url;
        }

        const profile = await StudentProfile.findOneAndUpdate(
            { user: req.user._id },
            { $set: updates },
            { new: true, runValidators: true }
        );

        res.json(profile);
    } catch (error) {
        next(error);
    }
};

// ── Academic Records ──────────────────────────────────────────────────────────

export const addAcademicRecord = async (req, res, next) => {
    try {
        const { semester, sgpa, cgpa, backlogs } = req.body;
        const record = new AcademicRecord({
            student: req.user._id,
            semester,
            sgpa,
            cgpa,
            backlogs
        });
        await record.save();
        await updateProfileCurrentCgpa(req.user._id);
        res.status(201).json(record);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ error: 'You already added a record for this semester' });
        }
        next(error);
    }
};

export const updateAcademicRecord = async (req, res, next) => {
    try {
        const record = await AcademicRecord.findOneAndUpdate(
            { _id: req.params.id, student: req.user._id },
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!record) return res.status(404).json({ error: 'Record not found' });
        await updateProfileCurrentCgpa(req.user._id);
        res.json(record);
    } catch (error) {
        next(error);
    }
};

export const deleteAcademicRecord = async (req, res, next) => {
    try {
        const record = await AcademicRecord.findOneAndDelete({ _id: req.params.id, student: req.user._id });
        if (!record) return res.status(404).json({ error: 'Record not found' });
        await updateProfileCurrentCgpa(req.user._id);
        res.json({ message: 'Record deleted' });
    } catch (error) {
        next(error);
    }
};

const updateProfileCurrentCgpa = async (studentId) => {
    const records = await AcademicRecord.find({ student: studentId }).sort({ semester: -1 }).limit(1);
    const currentCgpa = records.length > 0 ? records[0].cgpa : 0;
    await StudentProfile.findOneAndUpdate({ user: studentId }, { currentCgpa });
};

// ── Achievements ──────────────────────────────────────────────────────────────

export const addAchievement = async (req, res, next) => {
    try {
        const { title, category, date, description } = req.body;

        // Upload certificate to Cloudinary if provided (auto detects image or PDF)
        let certificateFile = null;
        if (req.file) {
            const isPdf = req.file.mimetype === 'application/pdf';
            const result = isPdf
                ? await uploadRawFile(req.file, 'certificates')
                : await uploadImage(req.file, 'achievements');
            certificateFile = result.url;
        }

        const achievement = new Achievement({
            student: req.user._id,
            title,
            category,
            date,
            description,
            certificateFile
        });
        await achievement.save();
        res.status(201).json(achievement);
    } catch (error) {
        next(error);
    }
};

export const updateAchievement = async (req, res, next) => {
    try {
        const updates = {};
        for (const field of ['title', 'category', 'date', 'description']) {
            if (req.body[field] !== undefined) updates[field] = req.body[field];
        }

        if (req.file) {
            const isPdf = req.file.mimetype === 'application/pdf';
            const result = isPdf
                ? await uploadRawFile(req.file, 'certificates')
                : await uploadImage(req.file, 'achievements');
            updates.certificateFile = result.url;
        }

        const achievement = await Achievement.findOneAndUpdate(
            { _id: req.params.id, student: req.user._id },
            { $set: updates },
            { new: true, runValidators: true }
        );
        if (!achievement) return res.status(404).json({ error: 'Achievement not found' });
        res.json(achievement);
    } catch (error) {
        next(error);
    }
};

export const deleteAchievement = async (req, res, next) => {
    try {
        const achievement = await Achievement.findOneAndDelete({ _id: req.params.id, student: req.user._id });
        if (!achievement) return res.status(404).json({ error: 'Achievement not found' });
        res.json({ message: 'Achievement deleted' });
    } catch (error) {
        next(error);
    }
};
