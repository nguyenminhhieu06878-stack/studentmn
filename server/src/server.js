import express from 'express';
import cors from 'cors';
import prisma from './prisma.js';
import authRouter from './routes/auth.js';
import { authenticateToken, authorizeRole } from './middleware/auth.js';
import { apiLimiter } from './middleware/rateLimiter.js';

import studentsRouter from './routes/students.js';
import classesRouter from './routes/classes.js';
import yearsRouter from './routes/years.js';
import subjectsRouter from './routes/subjects.js';
import scoresRouter from './routes/scores.js';
import attendanceRouter from './routes/attendance.js';
import reportsRouter from './routes/reports.js';
import conductsRouter from './routes/conducts.js';
import consentsRouter from './routes/consents.js';
import auditLogsRouter from './routes/audit-logs.js';

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*'}));
app.use(express.json());

// Apply rate limiting to all API routes
app.use('/api/', apiLimiter);

// Auth routes
app.use('/api/auth', authRouter);

// API Routes
app.use('/api/students', studentsRouter);
app.use('/api/classes', classesRouter);
app.use('/api/years', yearsRouter);
app.use('/api/subjects', subjectsRouter);
app.use('/api/scores', scoresRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/conducts', conductsRouter);
app.use('/api/consents', consentsRouter);
app.use('/api/audit-logs', auditLogsRouter);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

export default app;

