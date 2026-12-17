import { connectDatabase, disconnectDatabase } from '../config/database';
import { adminAuthService } from '../services/adminAuth.service';

/**
 * CLI seed script (`npm run seed:admin`) to initialize the primary Super-Admin account.
 */
async function runSeed(): Promise<void> {
  await connectDatabase();
  const result = await adminAuthService.seedSuperAdmin();

  if (result.created) {
    console.info(`✅ Super-Admin seeded successfully: ${result.admin.email}`);
  } else {
    console.info(`ℹ️ Super-Admin already exists: ${result.admin.email}`);
  }

  await disconnectDatabase();
}

runSeed()
  .then(() => process.exit(0))
  .catch(async (error) => {
    console.error('❌ Admin seed failed:', error);
    await disconnectDatabase().catch(() => undefined);
    process.exit(1);
  });
