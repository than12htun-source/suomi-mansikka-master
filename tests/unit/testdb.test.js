import { describe, expect, it } from 'vitest';
import { assertSafeTestTarget } from '../../scripts/testdb/guard.mjs';
import { seedTestDatabase, TEST_FINDINGS, TEST_USER_EMAIL } from '../../scripts/testdb/seed.mjs';
import { findingSchema } from '@/lib/schemas';

// These tests prove that the seed/reset tooling can never touch a real (production) database.
// They use a fake client — no network, no database.

describe('assertSafeTestTarget (production protection)', () => {
  it.each([
    ['http://127.0.0.1:54321', 'http://127.0.0.1:54321'],
    ['http://localhost:54321', 'http://localhost:54321'],
    ['http://[::1]:54321', 'http://[::1]:54321'],
  ])('accepts the local database %s', (url, origin) => {
    expect(assertSafeTestTarget(url, {})).toBe(origin);
  });

  it.each([
    ['https://abcdefghij.supabase.co'],
    ['https://db.example.com'],
    ['http://192.168.1.10:54321'],
    ['http://0.0.0.0:54321'],
    ['https://localhost.evil.com'],
  ])('refuses the remote database %s', (url) => {
    expect(() => assertSafeTestTarget(url, {})).toThrow(/not a local database/);
  });

  it('refuses a missing or invalid URL', () => {
    expect(() => assertSafeTestTarget(undefined, {})).toThrow(/not set/);
    expect(() => assertSafeTestTarget('', {})).toThrow(/not set/);
    expect(() => assertSafeTestTarget('not a url', {})).toThrow(/not a valid URL/);
  });

  it('refuses to run when NODE_ENV is production, even for a local URL', () => {
    expect(() => assertSafeTestTarget('http://127.0.0.1:54321', { NODE_ENV: 'production' })).toThrow(/production/);
  });
});

// A minimal stand-in for the supabase-js client that only records what was called.
function fakeSupabase({ existingUsers = [], failOn } = {}) {
  const calls = [];
  const inserted = [];
  const created = [];
  const fail = (step) => (failOn === step ? { message: `${step} failed` } : null);

  const client = {
    auth: {
      admin: {
        listUsers: async () => {
          calls.push('listUsers');
          return { data: { users: existingUsers }, error: fail('listUsers') };
        },
        deleteUser: async (id) => {
          calls.push(`deleteUser:${id}`);
          return { error: fail('deleteUser') };
        },
        createUser: async (args) => {
          calls.push('createUser');
          created.push(args);
          return { data: { user: { id: 'new-user-id' } }, error: fail('createUser') };
        },
      },
    },
    from: (table) => ({
      delete: () => ({
        not: async () => {
          calls.push(`clear:${table}`);
          return { error: fail('clear') };
        },
      }),
      insert: async (rows) => {
        calls.push(`insert:${table}`);
        inserted.push(...rows);
        return { error: fail('insert') };
      },
    }),
  };
  return { client, calls, inserted, created };
}

const LOCAL = 'http://127.0.0.1:54321';

describe('seedTestDatabase', () => {
  it('refuses a production URL before changing anything', async () => {
    const { client, calls } = fakeSupabase();
    await expect(
      seedTestDatabase(client, { url: 'https://abcdefghij.supabase.co', password: 'pw' })
    ).rejects.toThrow(/not a local database/);
    expect(calls).toEqual([]);
  });

  it('needs a test password', async () => {
    const { client, calls } = fakeSupabase();
    await expect(seedTestDatabase(client, { url: LOCAL })).rejects.toThrow(/TEST_USER_PASSWORD/);
    expect(calls).toEqual([]);
  });

  it('resets in the right order: remove old test user, clear findings, create user, insert data', async () => {
    const { client, calls } = fakeSupabase({
      existingUsers: [
        { id: 'old-test-user', email: TEST_USER_EMAIL },
        { id: 'someone-else', email: 'other@example.com' },
      ],
    });
    const result = await seedTestDatabase(client, { url: LOCAL, password: 'pw' });

    expect(calls).toEqual(['listUsers', 'deleteUser:old-test-user', 'clear:findings', 'createUser', 'insert:findings']);
    expect(result).toEqual({ userId: 'new-user-id', email: TEST_USER_EMAIL, findings: TEST_FINDINGS.length });
  });

  it('creates one confirmed test user and gives every finding to that user', async () => {
    const { client, inserted, created } = fakeSupabase();
    await seedTestDatabase(client, { url: LOCAL, password: 'pw' });

    expect(created).toEqual([{ email: TEST_USER_EMAIL, password: 'pw', email_confirm: true }]);
    expect(inserted).toHaveLength(TEST_FINDINGS.length);
    expect(inserted.every((row) => row.user_id === 'new-user-id')).toBe(true);
  });

  it.each([['listUsers'], ['clear'], ['createUser'], ['insert']])('stops with an error when "%s" fails', async (step) => {
    const { client } = fakeSupabase({ failOn: step });
    await expect(seedTestDatabase(client, { url: LOCAL, password: 'pw' })).rejects.toBeTruthy();
  });
});

describe('seed data', () => {
  it.each(TEST_FINDINGS.map((f) => [f.field_name, f]))('finding "%s" passes the findingSchema', (_name, f) => {
    const { field_name, pathogen_id, confidence, notes } = f;
    const result = findingSchema.safeParse({ field_name, pathogen_id, confidence, notes: notes ?? undefined });
    expect(result.success).toBe(true);
  });

  it('uses unique, fixed ids', () => {
    expect(new Set(TEST_FINDINGS.map((f) => f.id)).size).toBe(TEST_FINDINGS.length);
  });
});
