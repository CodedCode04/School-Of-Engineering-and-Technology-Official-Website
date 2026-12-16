/**
 * seed-branches-admin.js
 * Seeds approved branches for local development.
 * Run: npm run seed
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { syncApprovedCourses } from '../src/utils/syncApprovedCourses.js';
import { assertLocalSeedDatabase } from './seed-safety.js';

async function seed() {
  try {
    assertLocalSeedDatabase();
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await syncApprovedCourses();
    console.log('Synchronized all approved courses');

    console.log('Seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
