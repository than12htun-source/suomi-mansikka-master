import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  const { id } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return Response.json({ error: 'Supabase is not configured.' }, { status: 503 });

  const supabase = createClient(url, key);
  const { data, error } = await supabase.from('cultivars').select('*').eq('id', id).maybeSingle();
  if (error) return Response.json({ error: 'Could not load this variety.' }, { status: 502 });
  if (!data) return Response.json({ error: 'Variety not found.' }, { status: 404 });
  return Response.json(data);
}
