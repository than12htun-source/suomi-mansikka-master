import { assertSafeTestTarget } from './guard.mjs';

// Known test data. Fixed ids and dates make tests repeatable.
export const TEST_USER_EMAIL = 'test.grower@example.com';

export const TEST_FINDINGS = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    field_name: 'North field',
    pathogen_id: 'botrytis',
    confidence: 94.2,
    notes: 'Seen after a rainy week',
    created_at: '2026-07-10T08:00:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    field_name: 'Tunnel 2',
    pathogen_id: 'mildew',
    confidence: 91.5,
    notes: null,
    created_at: '2026-07-14T09:30:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    field_name: 'South field',
    pathogen_id: 'weevil',
    confidence: 97.0,
    notes: 'Cut flower stems near the field edge',
    created_at: '2026-05-20T06:45:00Z',
  },
];

/**
 * Reset the test database to a known state:
 *   1. delete the old test user (their findings are removed by "on delete cascade")
 *   2. empty the findings table
 *   3. create the test user (email already confirmed, so tests can log in directly)
 *   4. insert TEST_FINDINGS for that user
 *
 * @param supabase  a supabase-js client created with the SERVICE ROLE key
 * @param opts.url  the database URL — checked by the guard BEFORE anything is changed
 */
export async function seedTestDatabase(supabase, { url, email = TEST_USER_EMAIL, password } = {}) {
  assertSafeTestTarget(url); // throws for anything that is not a local database
  if (!password) throw new Error('TEST_USER_PASSWORD is not set.');

  const { data: list, error: listError } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (listError) throw listError;
  for (const user of list.users.filter((u) => u.email === email)) {
    const { error } = await supabase.auth.admin.deleteUser(user.id);
    if (error) throw error;
  }

  const { error: clearError } = await supabase.from('findings').delete().not('id', 'is', null);
  if (clearError) throw clearError;

  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (createError) throw createError;

  const rows = TEST_FINDINGS.map((f) => ({ ...f, user_id: created.user.id }));
  const { error: insertError } = await supabase.from('findings').insert(rows);
  if (insertError) throw insertError;

  return { userId: created.user.id, email, findings: rows.length };
}
