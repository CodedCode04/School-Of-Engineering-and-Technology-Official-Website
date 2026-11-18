import test from 'node:test';
import assert from 'node:assert/strict';

const dbModule = await import('../src/config/db.js');

test('development permits a placeholder URI for local UI verification', async () => {
    const previousEnvironment = process.env.NODE_ENV;
    const previousUri = process.env.MONGODB_URI;
    process.env.NODE_ENV = 'development';
    process.env.MONGODB_URI = 'mongodb+srv://<user>:<password>@<cluster>.mongodb.net/soet';

    await assert.doesNotReject(dbModule.connectDB());

    process.env.NODE_ENV = previousEnvironment;
    process.env.MONGODB_URI = previousUri;
});

test('production rejects a missing or placeholder URI', async () => {
    const previousEnvironment = process.env.NODE_ENV;
    const previousUri = process.env.MONGODB_URI;
    process.env.NODE_ENV = 'production';
    process.env.MONGODB_URI = 'mongodb+srv://<user>:<password>@<cluster>.mongodb.net/soet';

    await assert.rejects(dbModule.connectDB(), /Refusing to start in production/);

    process.env.NODE_ENV = previousEnvironment;
    process.env.MONGODB_URI = previousUri;
});
