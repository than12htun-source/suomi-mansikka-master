// Safety guard for everything that writes to a TEST database.
// The seed script wipes tables, so it must NEVER run against production.
// Rule: only a database on this computer (localhost / 127.0.0.1 / ::1) is accepted.

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

/**
 * Throws unless `url` points to a local database. Returns the URL origin when it is safe.
 * @param {string | undefined} url  e.g. process.env.SUPABASE_URL
 * @param {Record<string, string | undefined>} env  defaults to process.env
 */
export function assertSafeTestTarget(url, env = process.env) {
  if (env.NODE_ENV === 'production') {
    throw new Error('Refusing to run: NODE_ENV is "production".');
  }
  if (!url) {
    throw new Error('SUPABASE_URL is not set. Copy .env.test.example to .env.test and fill it in.');
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`SUPABASE_URL is not a valid URL: "${url}"`);
  }

  if (!LOCAL_HOSTS.has(parsed.hostname)) {
    throw new Error(
      `Refusing to run: "${parsed.hostname}" is not a local database. ` +
        'The test seed only works with Supabase local (supabase start).'
    );
  }
  return parsed.origin;
}
