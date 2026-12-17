import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env';

dns.setServers(['8.8.8.8', '1.1.1.1']);

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 4000;

/**
 * Connects to MongoDB Atlas with exponential-like retry logic and graceful disconnect support.
 */
export async function connectDatabase(attempt = 1): Promise<void> {
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.MONGODB_URI, {
      autoIndex: env.NODE_ENV !== 'production',
      serverSelectionTimeoutMS: 10000,
    });
    console.info(`✅ MongoDB Atlas connected (${mongoose.connection.name})`);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown MongoDB error';
    console.error(`❌ MongoDB connection attempt ${attempt}/${MAX_RETRIES} failed: ${message}`);

    if (attempt >= MAX_RETRIES) {
      throw new Error(`Failed to connect to MongoDB Atlas after ${MAX_RETRIES} attempts`);
    }

    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    return connectDatabase(attempt + 1);
  }
}

/**
 * Gracefully closes the active MongoDB connection.
 */
export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  console.info('🛑 MongoDB Atlas disconnected');
}
