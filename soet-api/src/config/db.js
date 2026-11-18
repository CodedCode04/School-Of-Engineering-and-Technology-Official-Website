import mongoose from 'mongoose';
import 'dotenv/config';

export const connectDB = async () => {
    const uri = process.env.MONGODB_URI?.trim();
    const isMockUri = !uri || /<user>|<password>|<cluster>|your_|example|placeholder/i.test(uri);

    if (isMockUri) {
        const message = 'MONGODB_URI is missing or still contains placeholder values.';
        if (process.env.NODE_ENV === 'production') {
            throw new Error(`${message} Refusing to start in production.`);
        }
        console.warn(`WARNING: ${message} Bypassing DB connect for local UI verification.`);
        return;
    }

    try {
        const conn = await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 5000, // Keep timeout sensible
            socketTimeoutMS: 45000
        });
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`MongoDB Connection Error: ${error.message}`);
        process.exit(1);
    }
};
