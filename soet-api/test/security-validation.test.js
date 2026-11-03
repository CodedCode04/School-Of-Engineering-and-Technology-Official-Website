import assert from 'node:assert/strict';
import test from 'node:test';
import { loginSchema, registerSchema, syllabusSchema } from '../src/utils/validators.js';
import { validate } from '../src/middleware/validate.js';
import { authorize, requireApproved } from '../src/middleware/auth.js';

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
