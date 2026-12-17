import http from 'http';
import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { env } from './config/env';

/**
 * Bootstraps MongoDB Atlas connection and starts the HTTP server.
 */
async function bootstrap(): Promise<void> {
  await connectDatabase();

  const app = createApp();
  const server = http.createServer(app);

  server.listen(env.PORT, () => {
    console.info(
      `🚀 Lucky Heritage Co. API running in ${env.NODE_ENV} mode on http://localhost:${env.PORT}/api/v1`
    );
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.info(`\nReceived ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((error) => {
  console.error('❌ Fatal startup error:', error);
  process.exit(1);
});
