// Usage:  npm run db:test:seed      (reads .env.test, see .env.test.example)
import { createClient } from '@supabase/supabase-js';
import { assertSafeTestTarget } from './testdb/guard.mjs';
import { seedTestDatabase, TEST_USER_EMAIL } from './testdb/seed.mjs';

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

try {
  assertSafeTestTarget(url);
  if (!serviceKey) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set (see .env.test.example).');

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const result = await seedTestDatabase(supabase, {
    url,
    email: process.env.TEST_USER_EMAIL || TEST_USER_EMAIL,
    password: process.env.TEST_USER_PASSWORD,
  });
  console.log(`Test database reset at ${url}`);
  console.log(`  test user : ${result.email}`);
  console.log(`  findings  : ${result.findings} rows`);
} catch (err) {
  console.error('Seed failed:', err.message ?? err);
  process.exit(1);
}
