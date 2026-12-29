import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import ChatRoom from '../src/models/ChatRoom.js';
import { allowedOrigins } from '../src/config/cors.js';
import { me } from '../src/controllers/auth.controller.js';

test('ChatRoom schema accepts general room type for auto-seeded common room', () => {
    const room = new ChatRoom({ name: 'Campus Common Room', type: 'general' });
    const validationError = room.validateSync();
    assert.equal(validationError, undefined);
});

test('CORS allowedOrigins includes all production frontend origins', () => {
    assert.ok(allowedOrigins.includes('https://soet.ac.in'));
    assert.ok(allowedOrigins.includes('https://www.soet.ac.in'));
    assert.ok(allowedOrigins.includes('https://soet-client.pages.dev'));
});

test('auth me controller re-issues a signed JWT token alongside user', async () => {
    const prevSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'test_secret_key_for_chat_auth_verification_12345';

    const req = {
        user: {
            _id: '507f1f77bcf86cd799439011',
            email: 'student@soet.ac.in',
            role: 'student',
            name: 'Test Student'
        },
        session: { sid: 'session-1', start: Math.floor(Date.now() / 1000) }
    };
    let payload;
    let cookie;
    const res = {
        cookie(name, value) {
            cookie = value;
        },
        json(body) {
            payload = body;
        }
    };

    await me(req, res, (err) => {
        if (err) throw err;
    });

    assert.equal(payload.user, req.user);
    assert.ok(payload.token);
    const decoded = jwt.verify(payload.token, process.env.JWT_SECRET);
    assert.equal(decoded.sid, 'session-1');
    assert.equal(cookie, payload.token);
    assert.equal(decoded.id, req.user._id);
    assert.equal(decoded.role, req.user.role);

    process.env.JWT_SECRET = prevSecret;
});
