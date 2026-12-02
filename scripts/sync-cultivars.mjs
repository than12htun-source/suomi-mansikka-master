import { readFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before syncing.');
}

// Import the existing catalog as a data URL so this one-time script can reuse
// its records without changing the app source format.
const source = await readFile(new URL('../lib/data/cultivars.js', import.meta.url), 'utf8');
const { CULTIVARS, CULTIVAR_HISTORY } = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
);

const records = CULTIVARS.map((cultivar) => ({
  id: cultivar.id,
  name: cultivar.name,
  origin: cultivar.origin,
  season: cultivar.season,
  hardiness: cultivar.hardiness,
  description: cultivar.desc,
  history: CULTIVAR_HISTORY[cultivar.id] ?? null,
  rating: cultivar.rating,
  is_standard: cultivar.standard,
  image_url: cultivar.id === 'rumba' ? '/cultivars/rumba.jpeg' : null,
}));

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const { error } = await supabase.from('cultivars').upsert(records, { onConflict: 'id' });
if (error) throw error;
const { count, error: countError } = await supabase
  .from('cultivars')
  .select('id', { count: 'exact', head: true });
if (countError) throw countError;
console.log(`Synced ${records.length} strawberry varieties. Table now contains ${count} rows.`);
