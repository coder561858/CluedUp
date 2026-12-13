import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRouter from './routes/api.js';
import { db } from './services/db.js';
import { getDatabaseHealth } from './config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  res.setHeader('Referrer-Policy', 'no-referrer-when-downgrade');
  next();
});

// API Routes
app.use('/api', apiRouter);

// Health check
app.get('/api/health', (req, res) => {
  const dbHealth = getDatabaseHealth();
  res.json({
    status: dbHealth.connected ? 'ok' : 'degraded',
    app: 'CluedUp API',
    version: '1.0.0',
    database: dbHealth,
    timestamp: new Date().toISOString()
  });
});

// Ensure any unhandled /api error always returns JSON instead of empty/HTML response
app.use('/api', (err, req, res, next) => {
  console.error('Unhandled API error:', err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

// Serve frontend in production if built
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

async function startServer() {
  try {
    await db.init();
    const dbHealth = getDatabaseHealth();
    console.log(`✅ Connected to MongoDB (${dbHealth.dbName} @ ${dbHealth.host})`);
    app.listen(PORT, () => {
      console.log(`🚀 CluedUp API server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
}

startServer();
