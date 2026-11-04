import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { authenticate } from '../src/middleware/auth.js';

process.env.JWT_SECRET = 'test_jwt_secret_key_12345';

test('authenticate middleware accepts valid access token', async () => {
    const token = jwt.sign(
        { id: '507f1f77bcf86cd799439011', email: 'test@soet.edu', role: 'student', type: 'access' },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );

    let nextCalled = false;
    let statusCalled = null;

    const req = {
        headers: { authorization: `Bearer ${token}` }
    };
    const res = {
        status(code) {
            statusCalled = code;
            return this;
        },
        json(data) {
            return data;
        }
    };

    // Mock User findById
    const User = (await import('../src/models/User.js')).default;
    const originalFindById = User.findById;
    User.findById = () => ({
        select: () => Promise.resolve({ _id: '507f1f77bcf86cd799439011', role: 'student', status: 'approved' })
    });

    try {
        await authenticate(req, res, () => { nextCalled = true; });
        assert.equal(nextCalled, true);
        assert.equal(statusCalled, null);
    } finally {
        User.findById = originalFindById;
    }
});

test('authenticate middleware rejects refresh token (token type confusion security check)', async () => {
    const refreshToken = jwt.sign(
        { id: '507f1f77bcf86cd799439011', type: 'refresh' },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );

    let nextCalled = false;
    let statusCalled = null;
    let errorData = null;

    const req = {
        headers: { authorization: `Bearer ${refreshToken}` }
    };
    const res = {
        status(code) {
            statusCalled = code;
            return this;
        },
        json(data) {
            errorData = data;
            return data;
        }
    };

    await authenticate(req, res, () => { nextCalled = true; });
    assert.equal(nextCalled, false);
    assert.equal(statusCalled, 401);
    assert.equal(errorData.error, 'Unauthorized: Invalid token type');
});
