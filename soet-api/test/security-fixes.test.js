import assert from 'node:assert/strict';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import { signAccessToken, verifyAccessToken } from '../src/utils/access-token.js';
import { signGoogleRegistrationToken } from '../src/utils/google-registration.js';
import { parseChatContent } from '../src/utils/chat-content.js';
import { assertFileContent } from '../src/utils/file-type.js';
import { isAbandoned, signConfirmationToken, verifyConfirmationToken } from '../src/utils/email-confirmation.js';
import { toWebUrl } from '../src/utils/safe-url.js';
import { validate } from '../src/middleware/validate.js';
import {
    academicRecordSchema,
    academicRecordUpdateSchema,
    enquirySchema,
    notificationSchema
} from '../src/utils/validators.js';
import SuccessStory from '../src/models/SuccessStory.js';

process.env.JWT_SECRET = 'a-test-secret-that-is-long-enough-for-signing';

const ID = '507f1f77bcf86cd799439011';

test('only access tokens open a session', () => {
    assert.equal(verifyAccessToken(signAccessToken({ _id: ID, role: 'student' })).id, ID);
    const oldRefreshToken = jwt.sign({ id: ID, role: 'student' }, process.env.JWT_SECRET);
    assert.throws(() => verifyAccessToken(oldRefreshToken));
    const eightDaysAgo = Math.floor(Date.now() / 1000) - 8 * 24 * 60 * 60;
    assert.throws(() => verifyAccessToken(signAccessToken({ _id: ID }, { sid: 'a', start: eightDaysAgo })), /too old/);
    assert.throws(() => verifyAccessToken(signGoogleRegistrationToken({ sub: '1', email: 'a@b.co', name: 'A' })));
});

test('user links are web addresses only', () => {
    assert.equal(toWebUrl('linkedin.com/in/ram'), 'https://linkedin.com/in/ram');
    assert.equal(toWebUrl(' https://a.co/x '), 'https://a.co/x');
    assert.equal(toWebUrl(''), '');
    for (const bad of ['javascript:alert(1)', 'JavaScript://a.co/%0aalert(1)', 'data:text/html,x']) {
        assert.throws(() => toWebUrl(bad), { statusCode: 400 }, bad);
    }
});

test('chat messages accept text and files the sender uploaded', () => {
    const upload = `private:chat/${ID}/2026/a-1.pdf`;
    assert.deepEqual(parseChatContent({ text: ' hi ', attachment: upload }, ID), { text: 'hi', attachment: upload });
    for (const bad of [{}, { text: '  ' }, { text: { $gt: '' } }, { text: 'x'.repeat(4001) },
        { attachment: 'javascript:alert(1)' }, { attachment: 'https://evil.com/a.pdf' },
        { attachment: 'private:resumes/2026/a.pdf' }, { attachment: 'private:chat/other/2026/a.pdf' },
        { attachment: `private:chat/${ID}/../../resumes/2026/a.pdf` }]) {
        assert.ok(parseChatContent(bad, ID).error, JSON.stringify(bad).slice(0, 80));
    }
});

test('validated requests keep only known fields', () => {
    const req = { body: { semester: '2', sgpa: '8', cgpa: '8.1', student: ID } };
    validate(academicRecordSchema)(req, {}, () => {});
    assert.deepEqual(req.body, { semester: 2, sgpa: 8, cgpa: 8.1, backlogs: 0 });
    assert.deepEqual(academicRecordUpdateSchema.parse({ body: { cgpa: 7 } }).body, { cgpa: 7 });
    assert.equal(academicRecordSchema.safeParse({ body: { semester: 1, sgpa: 9, cgpa: 500 } }).success, false);
});

test('the contact form payload is accepted with or without a phone number', () => {
    const body = {
        name: 'Ram Sharma', email: 'ram@example.com', phone: '', inquiryType: 'admission',
        subject: 'Admission', message: 'When does admission open?', newsletter: false
    };
    assert.equal(enquirySchema.safeParse({ body }).success, true);
    assert.equal(enquirySchema.safeParse({ body: { ...body, phone: '+91 98932 95134' } }).success, true);
    assert.equal(enquirySchema.safeParse({ body: { ...body, phone: '123' } }).success, false);
});

test('notices need a complete target', () => {
    const body = (target) => ({ body: { title: 'T', message: 'M', type: 'official', target } });
    assert.equal(notificationSchema.safeParse(body({ scope: 'branch', branch: ID })).success, true);
    for (const target of [undefined, { scope: 'branch' }, { scope: 'role', role: 'admin' }, { scope: 'user', user: 'x' }]) {
        assert.equal(notificationSchema.safeParse(body(target)).success, false);
    }
});

test('alumni stories can be rejected', () => {
    assert.equal(new SuccessStory({ alumni: ID, title: 't', body: 'b', status: 'rejected' }).validateSync(), undefined);
});

test('confirmation links and login tokens cannot stand in for each other', () => {
    const token = signConfirmationToken({ _id: ID, email: 'a@b.co' });
    assert.equal(verifyConfirmationToken(token).email, 'a@b.co');
    assert.throws(() => verifyAccessToken(token));
    assert.throws(() => verifyConfirmationToken(signAccessToken({ _id: ID })));
});

test('only old registrations that were never confirmed are abandoned', () => {
    const old = new Date(Date.now() - 25 * 60 * 60 * 1000);
    assert.equal(isAbandoned({ emailVerified: false, createdAt: old }), true);
    assert.equal(isAbandoned({ emailVerified: false, createdAt: new Date() }), false);
    assert.equal(isAbandoned({ emailVerified: true, createdAt: old }), false);
    assert.equal(isAbandoned({ createdAt: old }), false); // accounts from before email confirmation
});

test('file content must match the claimed type', () => {
    assertFileContent({ buffer: Buffer.from('%PDF-1.7'), mimetype: 'application/pdf' });
    assertFileContent({ buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0]), mimetype: 'image/jpeg' });
    for (const mimetype of ['image/png', 'application/pdf', 'image/webp', 'text/html']) {
        assert.throws(() => assertFileContent({ buffer: Buffer.from('<script>alert(1)</script>'), mimetype }), { statusCode: 400 });
    }
});
