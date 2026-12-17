import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

/**
 * Zod schema validating all required environment variables at startup.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5001),
  CLIENT_URL: z.string().url().default('http://localhost:3000'),
  ADMIN_URL: z.string().url().default('http://localhost:3000/account/admin'),

  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),

  JWT_USER_SECRET: z.string().min(16, 'JWT_USER_SECRET must be at least 16 characters'),
  JWT_USER_EXPIRES_IN: z.string().default('7d'),
  JWT_ADMIN_SECRET: z.string().min(16, 'JWT_ADMIN_SECRET must be at least 16 characters'),
  JWT_ADMIN_EXPIRES_IN: z.string().default('1d'),

  CLOUDINARY_CLOUD_NAME: z.string().min(1, 'CLOUDINARY_CLOUD_NAME is required'),
  CLOUDINARY_API_KEY: z.string().min(1, 'CLOUDINARY_API_KEY is required'),
  CLOUDINARY_API_SECRET: z.string().min(1, 'CLOUDINARY_API_SECRET is required'),

  BREVO_API_KEY: z.string().min(1, 'BREVO_API_KEY is required'),
  BREVO_SENDER_EMAIL: z.string().email().default('noreply@luckyheritage.in'),
  BREVO_SENDER_NAME: z.string().default('Lucky Heritage Co.'),

  STRIPE_SECRET_KEY: z.string().min(1, 'STRIPE_SECRET_KEY is required'),
  STRIPE_PUBLISHABLE_KEY: z.string().min(1, 'STRIPE_PUBLISHABLE_KEY is required'),
  STRIPE_WEBHOOK_SECRET: z.string().min(1, 'STRIPE_WEBHOOK_SECRET is required'),
  CURRENCY: z.literal('gbp').default('gbp'),

  ADMIN_SEED_NAME: z.string().default('Lucky Heritage Super Admin'),
  ADMIN_SEED_EMAIL: z.string().email().default('admin@luckyheritage.in'),
  ADMIN_SEED_PASSWORD: z.string().min(8).default('ChangeMe@2026!'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

/**
 * Validated, immutable application configuration object.
 */
export const env = Object.freeze(parsed.data);
export type EnvConfig = typeof env;
