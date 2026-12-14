import dns from 'node:dns';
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

  if (globalThis.__cluedupMongoPromise) {
    await globalThis.__cluedupMongoPromise;
    if (mongoose.connection.readyState === 1) {
      isConnected = true;
      return mongoose.connection;
    }
  }

  const uri = getMongoUri();
  const dbName = process.env.MONGODB_DB_NAME?.trim() || extractDbNameFromUri(uri) || 'cluedup';
  const connectOptions = {
    dbName,
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 10000
  };
  mongoose.set('strictQuery', true);

  const connectOnce = async () => {
    try {
      await mongoose.connect(uri, connectOptions);
    } catch (err) {
      const errText = `${err?.code || ''} ${err?.message || ''}`;
      const isSrvDnsError =
        uri.toLowerCase().startsWith('mongodb+srv://') &&
        /querySrv|ECONNREFUSED|EREFUSED|ETIMEOUT|ESERVFAIL|ENOTFOUND/i.test(errText);

      if (!isSrvDnsError) {
        throw err;
      }

      // Some Windows/ISP DNS resolvers refuse SRV lookups needed by mongodb+srv://; retry with public DNS
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect().catch(() => {});
      }
      const existingServers = dns.getServers().filter(s => s !== '127.0.0.1' && s !== '::1');
      dns.setServers(Array.from(new Set(['8.8.8.8', '1.1.1.1', ...existingServers])));
      await mongoose.connect(uri, connectOptions);
    }
  };

  globalThis.__cluedupMongoPromise = connectOnce().catch((err) => {
    globalThis.__cluedupMongoPromise = null;
    throw err;
  });

  await globalThis.__cluedupMongoPromise;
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
