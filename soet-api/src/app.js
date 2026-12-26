import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { corsOptions } from './config/cors.js';
import { globalLimiter, postLimiter } from './middleware/rate-limit.js';
import routes from './routes/index.js';

const app = express();

// Trust proxy required for Render deployments
app.set('trust proxy', 1);

// Security Headers
app.use(helmet());

// CORS Configuration
app.use(cors(corsOptions));

// HTTP Logging
app.use(morgan('combined'));

// Cookie Parser
app.use(cookieParser());

// Body parser with 1mb limit
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.use(globalLimiter);
app.use('/api', (req, res, next) => {
    if (req.method === 'POST') {
        return postLimiter(req, res, next);
    }
    next();
});

// Root API info endpoint
app.get('/', (req, res) => {
    const frontend = process.env.CLIENT_ORIGINS
        ?.split(',')
        .map(origin => origin.trim())
        .find(Boolean);

    res.json({
        message: 'SOET Backend API is running',
        health: '/health',
        api: '/api',
        frontend: frontend || null
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        uptime: process.uptime(),
        timestamp: new Date()
    });
});

// Serve static uploads — two directories:
// /uploads → profiles, syllabus, chat files
// public/uploads → announcement cover images & attachments
app.use('/uploads', express.static('uploads'));
app.use('/uploads', express.static('public/uploads'));

// API Routes
app.use('/api', routes);

// 404 Handler
app.use((req, res, next) => {
    res.status(404).json({ error: 'Route not found' });
});

// Centralized Error Handler
app.use((err, req, res, next) => {
    console.error(`[Error] ${err.message}`, err.stack);
    
    // Distinguish between handled validation errors, CORS errors, and internal crashes
    if (err.message === 'CORS_ERROR') {
        return res.status(403).json({ error: 'Forbidden: CORS origin not allowed' });
    }

    if (err.name === 'MulterError') {
        const tooLarge = err.code === 'LIMIT_FILE_SIZE';
        return res.status(tooLarge ? 413 : 400).json({ error: tooLarge ? 'The file is too large' : 'The file upload is not valid' });
    }
    if (err.name === 'ValidationError') {
        const [first] = Object.values(err.errors || {});
        return res.status(400).json({ error: first?.name === 'CastError' ? `Invalid value for ${first.path}` : first?.message || 'Invalid data' });
    }

    const statusCode = err.statusCode || 500;
    if (err.name === 'CastError') {
        return res.status(400).json({ error: 'Invalid resource identifier' });
    }
    const response = {
        error: statusCode === 500 ? 'Internal Server Error' : err.message
    };
    
    // Avoid leaking stack traces in production
    if (process.env.NODE_ENV !== 'production' && statusCode === 500) {
        response.details = err.stack;
    }

    res.status(statusCode).json(response);
});

export default app;
