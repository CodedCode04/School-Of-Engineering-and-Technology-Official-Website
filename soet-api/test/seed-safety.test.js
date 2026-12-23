import test from 'node:test';
import assert from 'node:assert/strict';
import { assertLocalSeedDatabase } from '../scripts/seed-safety.js';

const withEnvironment = (values, callback) => {
    const previous = Object.fromEntries(
        Object.keys(values).map((key) => [key, process.env[key]])
    );
    Object.assign(process.env, values);
    try {
        callback();
    } finally {
        for (const [key, value] of Object.entries(previous)) {
            if (value === undefined) delete process.env[key];
            else process.env[key] = value;
        }
    }
};

test('allows local MongoDB seed connections outside production', () => {
    withEnvironment({
        NODE_ENV: 'development',
        MONGODB_URI: 'mongodb://127.0.0.1:27017/soet'
    }, () => assert.doesNotThrow(assertLocalSeedDatabase));
});

test('rejects production and remote MongoDB seed connections', () => {
    withEnvironment({
        NODE_ENV: 'production',
        MONGODB_URI: 'mongodb://127.0.0.1:27017/soet'
    }, () => assert.throws(assertLocalSeedDatabase, /disabled in production/));

    withEnvironment({
        NODE_ENV: 'development',
        MONGODB_URI: 'mongodb+srv://cluster.example.test/soet'
    }, () => assert.throws(assertLocalSeedDatabase, /only connect to a local/));
});
