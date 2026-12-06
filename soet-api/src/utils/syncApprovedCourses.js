import Branch from '../models/Branch.js';
import { APPROVED_COURSES } from '../constants/approvedPrograms.js';

export async function syncApprovedCourses() {
    for (const course of APPROVED_COURSES) {
        const branch = await Branch.findOne({
            $or: [{ code: course.code }, { name: course.name }]
        });

        if (branch) {
            branch.set(course);
            await branch.save();
        } else {
            await Branch.create(course);
        }
    }
}
