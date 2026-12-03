import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

test('production configuration validator rejects development secrets and origins', async () => {
    await assert.rejects(
        execFileAsync(process.execPath, ['scripts/validate-production-config.js'], {
            cwd: process.cwd(),
            env: {
                ...process.env,
                NODE_ENV: 'production',
                MONGODB_URI: 'mongodb+srv://user:password@cluster.mongodb.net/soet',
                JWT_SECRET: 'dev_jwt_secret_soet_portal_secure_key_12345',
                CLIENT_ORIGINS: 'https://soet.ac.in',
                CLOUDINARY_CLOUD_NAME: 'cloud',
                CLOUDINARY_API_KEY: 'key',
                CLOUDINARY_API_SECRET: 'secret',
                SUPABASE_URL: 'https://example.supabase.co',
                SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
                SUPABASE_BUCKET: 'soet-assets',
                GOOGLE_CLIENT_ID: 'test-client-id.apps.googleusercontent.com'
            }
        }),
        /JWT_SECRET must be a unique production secret/
    );
});
