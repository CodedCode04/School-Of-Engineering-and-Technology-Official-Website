import test from 'node:test';
import assert from 'node:assert/strict';
import { getGoogleClientId } from '../src/utils/google-client-id.js';

test('prefers the backend Google client ID', () => {
    assert.equal(
        getGoogleClientId({
            GOOGLE_CLIENT_ID: ' server-client-id ',
            VITE_GOOGLE_CLIENT_ID: 'frontend-client-id'
        }),
        'server-client-id'
    );
});

test('falls back to the configured Vite client ID', () => {
    assert.equal(
        getGoogleClientId({ VITE_GOOGLE_CLIENT_ID: ' frontend-client-id ' }),
        'frontend-client-id'
    );
});

test('returns null when neither Google client ID is configured', () => {
    assert.equal(getGoogleClientId({ GOOGLE_CLIENT_ID: '  ', VITE_GOOGLE_CLIENT_ID: '' }), null);
});
