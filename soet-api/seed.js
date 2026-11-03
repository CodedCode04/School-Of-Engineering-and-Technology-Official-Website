import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './src/models/User.js';
import Branch from './src/models/Branch.js';
import { APPROVED_COURSES } from './src/constants/approvedPrograms.js';

async function seed() {
  try {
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
    const adminEmail = 'admin@soet.edu';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'Super Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        status: 'approved' // Admins are automatically approved
      });
      console.log('Created admin user: admin@soet.edu / admin123');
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
