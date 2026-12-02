import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return Response.json({ error: 'Supabase is not configured.' }, { status: 503 });

  const supabase = createClient(url, key);
  const { data, error } = await supabase.from('cultivars').select('*').order('name');
  if (error) return Response.json({ error: 'Could not load strawberry varieties.' }, { status: 502 });
  return Response.json(data);
}
