import app from './app.js';
import { db } from './services/db.js';
import { getDatabaseHealth } from './config/database.js';

const PORT = process.env.PORT || 5000;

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

if (!process.env.VERCEL && !process.env.VERCEL_ENV) {
  startServer();
}

export default app;
