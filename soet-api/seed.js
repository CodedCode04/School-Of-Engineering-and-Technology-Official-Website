import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './src/models/User.js';
import Branch from './src/models/Branch.js';
import { APPROVED_COURSES } from './src/constants/approvedPrograms.js';
import { assertLocalSeedDatabase } from './scripts/seed-safety.js';

async function seed() {
  try {
    const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.SEED_ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword || Buffer.byteLength(adminPassword, 'utf8') < 12) {
      throw new Error('Set SEED_ADMIN_EMAIL and a unique SEED_ADMIN_PASSWORD of at least 12 bytes.');
    }
    assertLocalSeedDatabase();
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create Approved Branches
    for (const branchData of APPROVED_COURSES) {
      const existingBranch = await Branch.findOne({ 
        $or: [{ code: branchData.code }, { name: branchData.name }] 
      });
      if (!existingBranch) {
        await Branch.create(branchData);
        console.log(`Created branch: ${branchData.name} (${branchData.code})`);
      } else {
        existingBranch.name = branchData.name;
        existingBranch.code = branchData.code;
        existingBranch.program = branchData.program;
        existingBranch.intake = branchData.intake;
        existingBranch.duration = branchData.duration;
        await existingBranch.save();
      }
    }

    // Create Admin
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(adminPassword, 12);
      await User.create({
        name: 'Super Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        status: 'approved' // Admins are automatically approved
      });
      console.log(`Created local admin account: ${adminEmail}`);
    } else {
      console.log('Admin user already exists.');
    }

    console.log('Seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
