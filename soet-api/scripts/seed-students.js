/**
 * seed-students.js
 * Seeds 30 mock student users with profiles, academic records, and achievements.
 * Run: npm run seed:students
 * NOTE: Run seed-branches-admin.js first to create branches.
 */
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

import User from '../src/models/User.js';
import StudentProfile from '../src/models/StudentProfile.js';
import Branch from '../src/models/Branch.js';
import AcademicRecord from '../src/models/AcademicRecord.js';
import Achievement from '../src/models/Achievement.js';
import { assertLocalSeedDatabase } from './seed-safety.js';

const seed = async () => {
    try {
        assertLocalSeedDatabase();
        const seedPassword = process.env.SEED_TEST_PASSWORD;
        if (!seedPassword || Buffer.byteLength(seedPassword, 'utf8') < 12) {
            throw new Error('Set SEED_TEST_PASSWORD to a unique password of at least 12 bytes.');
        }
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const branches = await Branch.find();
        if (branches.length === 0) {
            console.log('No branches found. Please run seed-branches-admin.js first.');
            process.exit(1);
        }

        const admin = await User.findOne({ role: 'admin' });
        const adminId = admin ? admin._id : null;

        const hashed = await bcrypt.hash(seedPassword, 12);

        console.log('Seeding 30 students...');

        const categories = ['academic', 'sports', 'cultural', 'technical', 'hackathon', 'internship', 'certification'];
        const statuses = ['Unplaced', 'Placed', 'Not Interested'];

        for (let i = 0; i < 30; i++) {
            const name = `Test Student ${String(i + 1).padStart(3, '0')}`;
            const email = `student-${i + 1}@example.test`;
            const branch = branches[Math.floor(Math.random() * branches.length)];

            // Create user
            const user = new User({
                name,
                email,
                password: hashed,
                role: 'student',
                branch: branch._id,
                status: 'approved'
            });
            await user.save();

            // Create profile
            const currentYear = ['1', '2', '3', '4'][Math.floor(Math.random() * 4)];
            const semester = String(parseInt(currentYear) * 2 - Math.floor(Math.random() * 2));

            const baseCgpa = 6 + Math.random() * 4;

            const profile = new StudentProfile({
                user: user._id,
                enrollmentNo: `TEST-2026-${String(i + 1).padStart(3, '0')}`,
                name,
                fatherName: 'Test Parent',
                course: 'B.Tech',
                department: branch.name,
                sessionBatch: '2022-2026',
                phone: '0000000000',
                validUntil: new Date('2026-06-30'),
                photo: '/uploads/default_photo.jpg',
                email,
                currentYear,
                semester,
                branch: branch._id,
                verificationStatus: 'verified',
                verifiedBy: adminId,
                verifiedAt: new Date(),
                skills: ['JavaScript', 'Python', 'React', 'Node.js', 'C++', 'Java'].sort(() => 0.5 - Math.random()).slice(0, 3),
                placementStatus: statuses[Math.floor(Math.random() * statuses.length)],
                currentCgpa: baseCgpa
            });

            if (Math.random() > 0.5) {
                profile.internships.push({
                    company: 'Tech Corp',
                    role: 'SDE Intern',
                    duration: '2 months',
                    description: 'Worked on backend APIs'
                });
            }

            await profile.save();

            // Create Academic Records
            const semestersPassed = parseInt(semester);
            for (let sem = 1; sem <= semestersPassed; sem++) {
                const sgpa = Math.min(10, Math.max(5, baseCgpa + (Math.random() * 2 - 1)));
                await AcademicRecord.create({
                    student: user._id,
                    semester: sem,
                    sgpa: sgpa.toFixed(2),
                    cgpa: sem === semestersPassed ? baseCgpa.toFixed(2) : ((baseCgpa + sgpa) / 2).toFixed(2),
                    backlogs: Math.random() > 0.8 ? 1 : 0
                });
            }

            // Create Achievements
            if (Math.random() > 0.3) {
                await Achievement.create({
                    student: user._id,
                    title: 'Participated in CodeFest',
                    category: categories[Math.floor(Math.random() * categories.length)],
                    date: new Date(new Date().getTime() - Math.random() * 10000000000),
                    description: 'Won 2nd prize in competitive programming.'
                });
            }
        }

        console.log('Successfully seeded 30 students.');
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seed();
