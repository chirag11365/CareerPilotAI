import mongoose from 'mongoose';
import { env } from './env.js';

export const dbState = { mode: 'memory', connected: false };

export async function connectDatabase() {
  if (!env.mongoUri) { dbState.mode = 'memory'; dbState.connected = false; return false; }
  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
    dbState.mode = 'mongo'; dbState.connected = true;
    console.log('Connected to MongoDB');
    return true;
  } catch (error) {
    dbState.mode = 'memory'; dbState.connected = false;
    console.error('MongoDB connection failed; using in-memory storage:', error.message);
    return false;
  }
}
