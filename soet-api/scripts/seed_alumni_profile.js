import mongoose from 'mongoose';
import 'dotenv/config';
import { assertLocalSeedDatabase } from './seed-safety.js';

async function run() {
  assertLocalSeedDatabase();
  await mongoose.connect(process.env.MONGODB_URI);
  const user = await mongoose.connection.collection('users').findOne({ email: 'alumni@soet.edu' });
  const branch = await mongoose.connection.collection('branches').findOne({ code: 'CSE' });
  if (user && branch) {
    await mongoose.connection.collection('alumniprofiles').updateOne(
      { user: user._id },
      {
        $set: {
          user: user._id,
          enrollmentNo: 'AL2021001',
          branch: branch._id,
          passingYear: 2021,
          company: 'Example Test Company',
          role: 'Test Engineer',
          location: 'Example City',
          email: 'alumni@soet.edu',
          phone: '0000000000',
          linkedin: 'https://linkedin.com'
        }
      },
      { upsert: true }
    );
    console.log('Alumni test profile seeded successfully');
  }
  process.exit(0);
}
run();
