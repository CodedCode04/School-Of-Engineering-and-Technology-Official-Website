import app from './app.js';
import { connectDB } from './config/db.js';
import 'dotenv/config';
import { initSocket } from './socket.js';
import mongoose from 'mongoose';
import { syncApprovedCourses } from './utils/syncApprovedCourses.js';
import { ensureChatRooms } from './utils/ensureChatRooms.js';

const PORT = process.env.PORT || 5000;

// Connect to Database
await connectDB();
if (mongoose.connection.readyState === 1) {
    await syncApprovedCourses();
    await ensureChatRooms();
    console.log('Approved course catalog is synchronized');
} else {
    console.warn('Skipping approved course sync because MongoDB is not connected');
}

const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});

// Init Socket.io
initSocket(server);

// Graceful Shutdown
const shutdown = () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
    });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);