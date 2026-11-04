import assert from 'node:assert/strict';
import test from 'node:test';
import { loginSchema, registerSchema, syllabusSchema } from '../src/utils/validators.js';
import { validate } from '../src/middleware/validate.js';
import jwt from 'jsonwebtoken';
import { authenticate, authorize, requireApproved } from '../src/middleware/auth.js';

const runSchema = (schema, request) => {
    const middleware = validate(schema);
    let nextCalled = false;
    let responseBody;
    const response = {
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            responseBody = body;
            return this;
        }
    };

    middleware(request, response, () => {
        nextCalled = true;
    });

    return { nextCalled, statusCode: response.statusCode, body: responseBody };
};

test('login validation accepts valid credentials and rejects malformed input', () => {
    const valid = runSchema(loginSchema, {
        body: { email: 'student@example.com', password: 'secure-pass' },
        query: {},
        params: {}
    });
    assert.equal(valid.nextCalled, true);

    const invalid = runSchema(loginSchema, {
        body: { email: 'not-an-email', password: 'x' },
        query: {},
        params: {}
    });
    assert.equal(invalid.nextCalled, false);
    assert.equal(invalid.statusCode, 400);
    assert.ok(Array.isArray(invalid.body.details));
    assert.ok(invalid.body.details.length >= 2);
});

test('registration validation rejects privileged roles and incomplete payloads', () => {
    const invalidRole = runSchema(registerSchema, {
        body: {
            name: 'Admin',
            email: 'admin@example.com',
            password: 'secure-pass',
            role: 'admin'
        },
        query: {},
        params: {}
    });
    assert.equal(invalidRole.statusCode, 400);

    const incomplete = runSchema(registerSchema, {
        body: {},
        query: {},
        params: {}
    });
    assert.equal(incomplete.statusCode, 400);
    assert.ok(incomplete.body.details.length >= 4);
});

test('syllabus validation coerces semester and enforces boundaries', () => {
    const firstSemester = runSchema(syllabusSchema, {
        body: {
            branch: 'branch-id',
            semester: '1',
            subjectName: 'Mathematics',
            subjectCode: 'MATH101'
        },
        query: {},
        params: {}
    });
    assert.equal(firstSemester.nextCalled, true);

    for (const semester of [0, 9, 'not-a-number']) {
        const result = runSchema(syllabusSchema, {
            body: {
                branch: 'branch-id',
                semester,
                subjectName: 'Mathematics',
                subjectCode: 'MATH101'
            },
            query: {},
            params: {}
        });
        assert.equal(result.statusCode, 400);
    }
});

test('authorization middleware enforces role and approval state', () => {
    let nextCalled = false;
    authorize('admin')({ user: { role: 'admin' } }, {}, () => {
        nextCalled = true;
    });
    assert.equal(nextCalled, true);

    const denied = {
        statusCode: 0,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json() {}
    };
    authorize('admin')({ user: { role: 'student' } }, denied, () => {
        throw new Error('denied user must not reach next');
    });
    assert.equal(denied.statusCode, 403);

    let approvedNext = false;
    requireApproved({ user: { role: 'admin', status: 'pending' } }, {}, () => {
        approvedNext = true;
    });
    assert.equal(approvedNext, true);

    const pending = {
        statusCode: 0,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json() {}
    };
    requireApproved({ user: { role: 'student', status: 'pending' } }, pending, () => {
        throw new Error('pending user must not reach next');
    });
    assert.equal(pending.statusCode, 403);
});

test('authenticate middleware accepts valid access token', async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key_12345';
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
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key_12345';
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
