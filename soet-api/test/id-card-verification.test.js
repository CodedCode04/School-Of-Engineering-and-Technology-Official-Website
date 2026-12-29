import test from 'node:test';
import assert from 'node:assert/strict';
import {
    createVerificationCode,
    isCardExpired,
    isVerificationCode,
    toPublicVerification,
    validUntilError
} from '../src/utils/id-card-verification.js';
import { googleRegistrationSchema } from '../src/utils/validators.js';

const profile = (overrides = {}) => ({
    name: 'Test Student',
    fatherName: 'Private Father',
    phone: '9999999999',
    email: 'private@example.com',
    enrollmentNo: 'EN001',
    course: 'B.Tech',
    department: 'CSE',
    sessionBatch: '2024-28',
    validUntil: new Date('2028-06-30'),
    photo: '/uploads/p.jpg',
    verificationStatus: 'verified',
    verifiedAt: new Date('2026-01-01'),
    user: { status: 'approved' },
    verifiedBy: { role: 'hod' },
    ...overrides
});
const now = new Date('2026-12-26T06:00:00Z');

test('verification codes are unique, URL-safe and strictly validated', () => {
    const code = createVerificationCode();
    assert.ok(isVerificationCode(code));
    assert.notEqual(code, createVerificationCode());
    for (const bad of ['', 'short', `${code}x`, `${code.slice(0, 23)}.`, { $ne: null }, undefined]) {
        assert.equal(isVerificationCode(bad), false);
    }
});

test('public verification names the approver and hides private details', () => {
    const result = toPublicVerification(profile(), now);
    assert.equal(result.status, 'valid');
    assert.equal(result.approval.by, 'HOD');
    const body = JSON.stringify(result);
    for (const secret of ['Private Father', '9999999999', 'private@example.com']) {
        assert.equal(body.includes(secret), false);
    }
    assert.equal(toPublicVerification(profile({ verifiedBy: { role: 'admin' } }), now).approval.by, 'Admin');
    assert.equal(toPublicVerification(profile({ verifiedBy: null }), now).approval.by, 'HOD/Admin');
});

test('blocked, deleted, rejected and pending students return no details', () => {
    for (const overrides of [
        { user: { status: 'blocked' } },
        { user: null },
        { verificationStatus: 'rejected' },
        { verificationStatus: 'pending' }
    ]) {
        assert.deepEqual(toPublicVerification(profile(overrides), now), { status: 'revoked' });
    }
});

test('a card expires after its last day ends in India', () => {
    const validUntil = new Date('2026-06-30T00:00:00Z');
    assert.equal(isCardExpired(validUntil, new Date('2026-06-30T18:00:00Z')), false);
    assert.equal(isCardExpired(validUntil, new Date('2026-06-30T19:00:00Z')), true);
    assert.equal(toPublicVerification(profile({ validUntil }), now).status, 'expired');
});

test('new cards need a real expiry date that has not passed', () => {
    assert.equal(validUntilError('2028-06-30', now), null);
    assert.equal(validUntilError('2026-12-26', now), null);
    assert.match(validUntilError('2005-01-15', now), /already passed/);
    for (const bad of [undefined, '', 'abc']) assert.match(validUntilError(bad, now), /valid ID card expiry/);
});

test('Google registration accepts only student and alumni roles', () => {
    const parse = role => googleRegistrationSchema.safeParse({
        body: {
            registrationToken: 'token', branch: 'a'.repeat(24), role, name: 'Ram Sharma', enrollmentNo: 'EN1',
            fatherName: 'Shyam', course: 'B.Tech', department: 'CSE', sessionBatch: '2024-2028', phone: '9893295134',
            validUntil: '2028-06-30', currentYear: '1', semester: '1', passingYear: '2020'
        }
    });
    assert.equal(parse('student').data.body.role, 'student');
    assert.equal(parse('alumni').data.body.role, 'alumni');
    for (const role of [undefined, 'admin', 'hod', 'teacher', 'tpo']) assert.equal(parse(role).success, false);
});
