/**
 * seed-test-accounts.js
 * Seeds one test account per role (hod, teacher, student, alumni, tpo).
 * Run: npm run seed:test
 * NOTE: Run seed-branches-admin.js first to create branches.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../src/models/User.js';
import Branch from '../src/models/Branch.js';
import { assertLocalSeedDatabase } from './seed-safety.js';

async function seedTestAccounts() {
  try {
    assertLocalSeedDatabase();
    const seedPassword = process.env.SEED_TEST_PASSWORD;
    if (!seedPassword || Buffer.byteLength(seedPassword, 'utf8') < 12) {
        throw new Error('Set SEED_TEST_PASSWORD to a unique password of at least 12 bytes.');
    }
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const cseBranch = await Branch.findOne({ code: 'CSE' });
    if (!cseBranch) {
        throw new Error('Run seed-branches-admin.js first to create branches');
    }

    const roles = ['hod', 'teacher', 'student', 'alumni'];

    for (const role of roles) {
        const email = `${role}@soet.edu`;
        const existing = await User.findOne({ email });
        if (!existing) {
            const hashedPassword = await bcrypt.hash(seedPassword, 12);
            await User.create({
                name: `Test ${role.charAt(0).toUpperCase() + role.slice(1)}`,
                email,
                password: hashedPassword,
                role,
                branch: cseBranch._id,
                status: 'approved'
            });
            console.log(`Created local test account: ${email}`);
        } else {
            console.log(`Test account ${email} already exists`);
        }
    }

    // TPO does not need a branch
    const tpoEmail = 'tpo@soet.edu';
    const existingTpo = await User.findOne({ email: tpoEmail });
    if (!existingTpo) {
        const hashedPassword = await bcrypt.hash(seedPassword, 12);
        await User.create({
            name: 'Test TPO',
            email: tpoEmail,
            password: hashedPassword,
            role: 'tpo',
            status: 'approved'
        });
        console.log(`Created local test account: ${tpoEmail}`);
    } else {
        console.log(`Test account ${tpoEmail} already exists`);
    }

    console.log('Test accounts seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seedTestAccounts();
