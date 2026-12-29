import StudentProfile from '../models/StudentProfile.js';
import AcademicRecord from '../models/AcademicRecord.js';
import Achievement from '../models/Achievement.js';
import { deleteStoredFile, toFileLink, uploadPrivateFile } from '../services/private-files.js';
import { httpError } from '../utils/http-error.js';
import { toWebUrl } from '../utils/safe-url.js';

/** Portfolio records with links that open the private files for a limited time. */
export const withFileLinks = async ({ profile, academics, achievements }) => ({
    profile: profile && { ...profile.toObject(), resumeFile: await toFileLink(profile.resumeFile) },
    academics,
    achievements: await Promise.all(achievements.map(async (achievement) => ({
        ...achievement.toObject(),
        certificateFile: await toFileLink(achievement.certificateFile)
    })))
});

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
        
        res.json(await withFileLinks({ profile, academics, achievements }));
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
        const previous = await StudentProfile.findOne({ user: req.user._id }).select('placementStatus resumeFile');
        if (!previous) return res.status(404).json({ error: 'Profile not found' });
        if (placementStatus && placementStatus !== previous.placementStatus) {
            updates.placementStatus = placementStatus;
            updates.placementChecked = false;
        }
        if (linkedin !== undefined) updates.linkedin = toWebUrl(linkedin, 'LinkedIn profile');
        if (github !== undefined) updates.github = toWebUrl(github, 'GitHub profile');

        if (req.file) updates.resumeFile = await uploadPrivateFile(req.file, 'resumes');

        const profile = await StudentProfile.findOneAndUpdate(
            { user: req.user._id },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (req.file) await deleteStoredFile(previous.resumeFile);

        const { profile: result } = await withFileLinks({ profile, achievements: [] });
        res.json(result);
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
            { $set: req.body, $unset: { checkedAt: 1, checkedBy: 1 } },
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

export const updateProfileCurrentCgpa = async (studentId) => {
    const records = await AcademicRecord.find({ student: studentId }).sort({ semester: -1 }).limit(1);
    const currentCgpa = records.length > 0 ? records[0].cgpa : 0;
    const cgpaChecked = Boolean(records[0]?.checkedAt);
    await StudentProfile.findOneAndUpdate({ user: studentId }, { currentCgpa, cgpaChecked });
};

// ── Achievements ──────────────────────────────────────────────────────────────

export const addAchievement = async (req, res, next) => {
    try {
        const { title, category, date, description } = req.body;

        const certificateFile = req.file ? await uploadPrivateFile(req.file, 'certificates') : null;

        const achievement = new Achievement({
            student: req.user._id,
            title,
            category,
            date,
            description,
            certificateFile
        });
        await achievement.save();
        res.status(201).json((await withFileLinks({ achievements: [achievement] })).achievements[0]);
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

        const previous = await Achievement.findOne({ _id: req.params.id, student: req.user._id }).select('certificateFile');
        if (!previous) return res.status(404).json({ error: 'Achievement not found' });
        if (req.file) updates.certificateFile = await uploadPrivateFile(req.file, 'certificates');

        const achievement = await Achievement.findOneAndUpdate(
            { _id: req.params.id, student: req.user._id },
            { $set: updates },
            { new: true, runValidators: true }
        );
        if (!achievement) return res.status(404).json({ error: 'Achievement not found' });
        if (req.file) await deleteStoredFile(previous.certificateFile);
        res.json((await withFileLinks({ achievements: [achievement] })).achievements[0]);
    } catch (error) {
        next(error);
    }
};

export const deleteAchievement = async (req, res, next) => {
    try {
        const achievement = await Achievement.findOneAndDelete({ _id: req.params.id, student: req.user._id });
        if (!achievement) return res.status(404).json({ error: 'Achievement not found' });
        await deleteStoredFile(achievement.certificateFile);
        res.json({ message: 'Achievement deleted' });
    } catch (error) {
        next(error);
    }
};
