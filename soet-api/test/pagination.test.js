import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeRegex, getPagination } from '../src/utils/pagination.js';

test('pagination applies safe defaults and caps extreme limits', () => {
    assert.deepEqual(getPagination({}), { page: 1, limit: 20, skip: 0 });
    assert.deepEqual(getPagination({ page: '2', limit: '1000' }), {
        page: 2,
        limit: 100,
        skip: 100
    });
    assert.deepEqual(getPagination({ page: '-1', limit: 'not-a-number' }, 10), {
        page: 1,
        limit: 10,
        skip: 0
    });
});

test('regex escaping treats search input as literal text', () => {
    assert.equal(escapeRegex('a+b[c]'), 'a\\+b\\[c\\]');
});
