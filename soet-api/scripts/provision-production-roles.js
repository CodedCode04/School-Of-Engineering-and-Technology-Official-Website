import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../src/models/User.js';
import Branch from '../src/models/Branch.js';

const required = [
    'PROVISION_ADMIN_EMAIL',
    'PROVISION_ADMIN_PASSWORD',
    'PROVISION_HOD_EMAIL',
    'PROVISION_HOD_PASSWORD',
    'PROVISION_HOD_BRANCH_CODE',
    'PROVISION_TPO_EMAIL',
    'PROVISION_TPO_PASSWORD'
];

const missing = required.filter((name) => !process.env[name]?.trim());
if (missing.length > 0) {
    console.error(`Missing provisioning variables: ${missing.join(', ')}`);
    process.exit(1);
}

const validatePassword = (name) => {
    const password = process.env[name];
    if (password.length < 12) {
        throw new Error(`${name} must be at least 12 characters`);
    }
    return password;
};

const upsertRole = async ({ email, password, role, branch }) => {
    const passwordHash = await bcrypt.hash(password, 12);
    const update = {
        name: role === 'admin' ? 'Production Admin' : 'Production HOD',
        email: email.toLowerCase(),
        password: passwordHash,
        role,
        status: 'approved'
    };

    if (branch) update.branch = branch;

    await User.findOneAndUpdate(
        { email: update.email },
        { $set: update },
        { upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
};

try {
    validatePassword('PROVISION_ADMIN_PASSWORD');
    validatePassword('PROVISION_HOD_PASSWORD');
    validatePassword('PROVISION_TPO_PASSWORD');

    await mongoose.connect(process.env.MONGODB_URI);
    const branch = await Branch.findOne({ code: process.env.PROVISION_HOD_BRANCH_CODE });
    if (!branch) {
        throw new Error(`Branch not found: ${process.env.PROVISION_HOD_BRANCH_CODE}`);
    }

    await upsertRole({
        email: process.env.PROVISION_ADMIN_EMAIL,
        password: process.env.PROVISION_ADMIN_PASSWORD,
        role: 'admin'
    });
    await upsertRole({
        email: process.env.PROVISION_HOD_EMAIL,
        password: process.env.PROVISION_HOD_PASSWORD,
        role: 'hod',
        branch: branch._id
    });
    await upsertRole({
        email: process.env.PROVISION_TPO_EMAIL,
        password: process.env.PROVISION_TPO_PASSWORD,
        role: 'tpo'
    });

    console.log('Production Admin, HOD, and TPO accounts provisioned successfully.');
} catch (error) {
    console.error(`Role provisioning failed: ${error.message}`);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
