export function assertLocalSeedDatabase() {
    if (process.env.NODE_ENV === 'production') {
        throw new Error('Seed scripts are disabled in production.');
    }

    const uri = process.env.MONGODB_URI?.trim();
    if (!uri) {
        throw new Error('Set MONGODB_URI to a local development database before seeding.');
    }

    let hostname;
    try {
        hostname = new URL(uri).hostname.replace(/^\[|\]$/g, '').toLowerCase();
    } catch {
        throw new Error('MONGODB_URI is not a valid MongoDB connection URL.');
    }

    if (!['localhost', '127.0.0.1', '::1'].includes(hostname)) {
        throw new Error('Seed scripts may only connect to a local MongoDB instance.');
    }
}
