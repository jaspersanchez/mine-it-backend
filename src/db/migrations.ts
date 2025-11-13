import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrationClient } from './index.js';

async function runMigrations() {
  console.log('Running migrations...');

  const db = drizzle(migrationClient);
  await migrate(db, { migrationsFolder: './src/db/migrations' });

  console.log('Migrations complete!');
  await migrationClient.end();
}

runMigrations().catch(console.error);
