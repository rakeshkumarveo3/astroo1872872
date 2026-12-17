import 'dotenv/config';
import { closePgPool, isPostgresConfigured } from '../src/db/index.ts';
import { ensurePostgresSchema, syncStoreToPostgres } from '../src/db/postgresSync.ts';
import { getStore } from '../src/server/store.ts';

async function main() {
  if (!isPostgresConfigured()) {
    console.error(
      'ERROR: DATABASE_URL is not configured. Add DATABASE_URL=postgresql://user:pass@localhost:5432/dashamarg to your .env file and re-run npm run db:migrate.',
    );
    process.exit(1);
  }

  console.log('Connecting to PostgreSQL and ensuring schema...');
  await ensurePostgresSchema();

  const store = getStore();
  console.log('Migrating all existing Dasha Marg data into PostgreSQL...');
  await syncStoreToPostgres(store);

  console.log(
    `Migration complete: ${store.users.length} users, ${store.astrologers.length} astrologers, ${store.products.length} products, ${store.consultationPackages.length + store.spiritualServices.length + store.questionPackages.length + store.vedicHawanPackages.length + store.baglamukhiHawanPackages.length} services/packages, ${store.orders.length} orders, ${store.bookings.length} bookings, ${store.hawanInquiries.length} hawan inquiries.`,
  );

  await closePgPool();
}

main().catch(async (err) => {
  console.error('PostgreSQL migration failed:', err);
  await closePgPool();
  process.exit(1);
});
