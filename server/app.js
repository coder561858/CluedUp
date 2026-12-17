import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRouter from './routes/api.js';
import { db } from './services/db.js';
import { getDatabaseHealth } from './config/database.js';
import { createSessionMiddleware } from './services/sessionContext.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use((req, res, next) => {
  res.setHeader('Referrer-Policy', 'no-referrer-when-downgrade');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  next();
});
app.use(createSessionMiddleware());

// Health check (accepts both /api/health and stripped /health on Vercel Services)
app.get(['/api/health', '/health'], async (req, res) => {
  try {
    await db.init();
    const dbHealth = getDatabaseHealth();
    res.json({
      status: dbHealth.connected ? 'ok' : 'degraded',
      app: 'CluedUp API',
      version: '1.0.0',
      database: dbHealth,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(503).json({
      status: 'error',
      app: 'CluedUp API',
      version: '1.0.0',
      database: {
        ...getDatabaseHealth(),
        error: err.message
      },
      timestamp: new Date().toISOString()
    });
  }
});

// API Routes
app.use('/api', apiRouter);
if (process.env.VERCEL || process.env.VERCEL_ENV) {
  // Fallback in case Vercel Services strips the /api prefix before forwarding to Express
  app.use('/', apiRouter);
}

// Ensure any unhandled /api error always returns JSON instead of empty/HTML response
app.use(['/api', '/'], (err, req, res, next) => {
  console.error('Unhandled API error:', err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

// Serve built frontend locally when not running inside Vercel serverless runtime
if (!process.env.VERCEL && !process.env.VERCEL_ENV) {
  const clientDist = path.join(__dirname, '../client/dist');
  app.use(express.static(clientDist));

  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'Endpoint not found' });
    }
    res.sendFile(path.join(clientDist, 'index.html'), (err) => {
      if (err) {
        res.status(200).send('CluedUp Backend is active. Run Vite dev server for frontend.');
      }
    });
  });
}

export default app;
