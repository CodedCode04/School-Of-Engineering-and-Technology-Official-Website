/**
 * seed-branches-admin.js
 * Seeds initial branches and the super-admin account.
 * Run: npm run seed
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../src/models/User.js';
import { syncApprovedCourses } from '../src/utils/syncApprovedCourses.js';

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await syncApprovedCourses();
    console.log('Synchronized all approved courses');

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
        status: 'approved'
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
