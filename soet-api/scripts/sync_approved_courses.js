import 'dotenv/config';
import mongoose from 'mongoose';
import Branch from '../src/models/Branch.js';
import ChatRoom from '../src/models/ChatRoom.js';
import User from '../src/models/User.js';
import StudentProfile from '../src/models/StudentProfile.js';
import { APPROVED_COURSES } from '../src/constants/approvedPrograms.js';
import { assertLocalSeedDatabase } from './seed-safety.js';

async function syncCourses() {
  try {
    assertLocalSeedDatabase();
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // 1. Upsert all 27 approved courses
    const branchMap = {};
    for (const course of APPROVED_COURSES) {
      let branch = await Branch.findOne({ 
        $or: [
          { code: course.code },
          { name: course.name }
        ]
      });

      if (branch) {
        branch.name = course.name;
        branch.code = course.code;
        branch.program = course.program;
        branch.intake = course.intake;
        branch.duration = course.duration;
        await branch.save();
        console.log(`Updated course: ${course.name} (${course.code})`);
      } else {
        branch = await Branch.create({
          name: course.name,
          code: course.code,
          program: course.program,
          intake: course.intake,
          duration: course.duration
        });
        console.log(`Created course: ${course.name} (${course.code})`);
      }
      branchMap[course.code] = branch;
    }

    // 2. Map old branch names to approved courses if needed
    // E.g. 'Computer Science and Engineering' (code 'CSE') -> 'CSE (AI & Machine Learning)' or 'Electronics & Computer Science'
    const ecsBranch = branchMap['BT-ECS'];
    const aimlBranch = branchMap['BT-AIML'];
    const targetMigrationBranch = aimlBranch || ecsBranch;

    // 3. Remove IT (Information Technology) and migrate any references
    const itBranch = await Branch.findOne({ $or: [{ code: 'IT' }, { name: 'Information Technology' }] });
    if (itBranch && targetMigrationBranch) {
      const uRes = await User.updateMany({ branch: itBranch._id }, { $set: { branch: targetMigrationBranch._id } });
      const pRes = await StudentProfile.updateMany(
        { branch: itBranch._id },
        { 
          $set: { 
            branch: targetMigrationBranch._id,
            department: targetMigrationBranch.name
          } 
        }
      );
      console.log(`Migrated ${uRes.modifiedCount} users and ${pRes.modifiedCount} profiles from IT to ${targetMigrationBranch.name}`);

      await ChatRoom.deleteMany({ $or: [{ branch: itBranch._id }, { name: 'IT Student Room' }] });
      await Branch.findByIdAndDelete(itBranch._id);
      console.log('Removed obsolete IT branch and IT Student Room.');
    }

    // 4. Ensure each approved branch has a dedicated Student Room
    for (const course of APPROVED_COURSES) {
      const branch = branchMap[course.code];
      if (!branch) continue;

      const roomName = `${course.name} Room`;
      let room = await ChatRoom.findOne({ branch: branch._id });
      if (!room) {
        room = await ChatRoom.findOne({ name: roomName });
      }

      if (!room) {
        await ChatRoom.create({
          name: roomName,
          type: 'branch',
          branch: branch._id
        });
        console.log(`Created chat room: ${roomName}`);
      } else {
        room.name = roomName;
        room.type = 'branch';
        room.branch = branch._id;
        await room.save();
      }
    }

    console.log('Successfully synced all 27 approved courses and chat rooms!');
    process.exit(0);
  } catch (err) {
    console.error('Course sync error:', err);
    process.exit(1);
  }
}

syncCourses();
