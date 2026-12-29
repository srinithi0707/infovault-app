import './../config/env';
import { prisma, warmDatabaseConnection } from '../config/prisma';
import { runDemoSeed } from '../services/demo.seed';

async function main() {
  await warmDatabaseConnection();
  const summary = await runDemoSeed();
  console.log('DEMO_SEED_SUMMARY:', JSON.stringify(summary, null, 2));
}

main()
  .catch((err) => {
    console.error('Demo seed failed:', err?.message || err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
