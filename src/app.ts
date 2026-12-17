import compression from 'compression';
import cors from 'cors';
import express, { Application, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { swaggerSpec, swaggerUiOptions } from './docs/swagger.config';
import { errorHandlerMiddleware } from './middlewares/errorHandler.middleware';
import { v1Router } from './routes';
import { webhookRoutes } from './routes/webhook.routes';

/**
 * Configures and returns the Express application instance.
 */
export function createApp(): Application {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers (CSP relaxed for Swagger UI assets) & CORS
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
        },
      },
    })
  );
  app.use(
    cors({
      origin: [env.CLIENT_URL, env.ADMIN_URL],
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Global rate limiter for API protection
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        message: 'Too many requests from this IP. Please try again shortly.',
      },
    })
  );

  // Stripe webhook route MUST be mounted before express.json() to preserve raw request body
  app.use('/api/v1/webhooks', webhookRoutes);

  // Request parsing, compression & logging
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

  // Interactive OpenAPI 3.0 Swagger UI & raw JSON spec
  app.get('/api-docs.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.status(200).send(swaggerSpec);
  });
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

  // REST API v1 routes
  app.use('/api/v1', v1Router);

  // 404 fallback
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
  });

  // Centralized error handler
  app.use(errorHandlerMiddleware);

  return app;
}
