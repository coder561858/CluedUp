import mongoose from 'mongoose';

let isConnected = false;

export function getMongoUri() {
  return process.env.MONGODB_URI?.trim() || 'mongodb://127.0.0.1:27017/cluedup';
}

function extractDbNameFromUri(uri) {
  const withoutProtocol = uri.replace(/^mongodb(\+srv)?:\/\//i, '');
  const slashIdx = withoutProtocol.indexOf('/');
  if (slashIdx === -1) return null;
  const dbPart = withoutProtocol.slice(slashIdx + 1).split('?')[0].trim();
  return dbPart || null;
}

export async function connectDatabase() {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = getMongoUri();
  const dbName = process.env.MONGODB_DB_NAME?.trim() || extractDbNameFromUri(uri) || 'cluedup';
  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    dbName,
    serverSelectionTimeoutMS: 10000
  });

  isConnected = mongoose.connection.readyState === 1;
  return mongoose.connection;
}

export function getDatabaseHealth() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  const readyState = mongoose.connection.readyState;
  return {
    type: 'mongodb',
    status: states[readyState] || 'unknown',
    connected: readyState === 1,
    dbName: mongoose.connection.name || null,
    host: mongoose.connection.host || null
  };
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
  }
}
