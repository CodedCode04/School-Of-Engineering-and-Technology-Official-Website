export const getGoogleClientId = (env = process.env) =>
    env.GOOGLE_CLIENT_ID?.trim() || env.VITE_GOOGLE_CLIENT_ID?.trim() || null;
