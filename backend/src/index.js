import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import healthRouter from './routes/health.js';
import complaintsRouter from './routes/complaints.js';
import intelligenceRouter from './routes/intelligence.js';
import ttsRouter from './routes/tts.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { readComplaints } from './services/storage.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend development and production containers
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Parse JSON bodies
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Simple request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
    }
  });
  next();
});

// API Routes
app.use('/api/health', healthRouter);
app.use('/api/complaints', complaintsRouter);
app.use('/api/analyze', intelligenceRouter);
app.use('/api/tts', ttsRouter);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to BOLSETU Multilingual Voice-First Civic Assistance API',
    documentation: '/api/health',
    endpoints: [
      'GET  /api/health',
      'GET  /api/complaints',
      'POST /api/complaints',
      'GET  /api/complaints/:id',
      'PATCH /api/complaints/:id/status',
      'GET  /api/complaints/stats/analytics',
      'POST /api/analyze'
    ]
  });
});

// 404 & Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

// Ensure storage is initialized on startup
readComplaints();

// Start HTTP server only if run directly and not in test mode
const isMain = process.argv[1] && (process.argv[1].endsWith('index.js') || process.argv[1].endsWith('src\\index.js') || process.argv[1].endsWith('src/index.js'));
if (isMain && process.env.NODE_ENV !== 'test') {
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`===============================================`);
    console.log(`🚀 BOLSETU Backend API running on port ${PORT}`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`🩺 Health check: http://localhost:${PORT}/api/health`);
    console.log(`===============================================`);
  });

  // Graceful shutdown handling
  const shutdown = () => {
    console.log('Shutting down BOLSETU backend server...');
    server.close(() => {
      console.log('Server closed gracefully.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

export default app;
