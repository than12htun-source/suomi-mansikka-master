import { beforeEach, describe, expect, it, vi } from 'vitest';

const { createClient } = vi.hoisted(() => ({ createClient: vi.fn() }));
vi.mock('@supabase/supabase-js', () => ({ createClient }));

import { GET } from '@/app/api/cultivars/route';

describe('GET /api/cultivars', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  });

  it('returns 503 when Supabase is not configured', async () => {
    const response = await GET();

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: 'Supabase is not configured.' });
    expect(createClient).not.toHaveBeenCalled();
  });

  it('uses the publishable key first and returns name-sorted cultivar rows', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://localhost:54321';
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'publishable';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'legacy-anon';
    const rows = [{ name: 'Honeoye' }, { name: 'Polka' }];
    const order = vi.fn().mockResolvedValue({ data: rows, error: null });
    const select = vi.fn().mockReturnValue({ order });
    const from = vi.fn().mockReturnValue({ select });
    createClient.mockReturnValue({ from });

    const response = await GET();

    expect(createClient).toHaveBeenCalledWith('http://localhost:54321', 'publishable');
    expect(from).toHaveBeenCalledWith('cultivars');
    expect(select).toHaveBeenCalledWith('*');
    expect(order).toHaveBeenCalledWith('name');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(rows);
  });

  it('falls back to the anon key and returns 502 when the database query fails', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://localhost:54321';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'legacy-anon';
    const order = vi.fn().mockResolvedValue({ data: null, error: new Error('database unavailable') });
    createClient.mockReturnValue({ from: () => ({ select: () => ({ order }) }) });

    const response = await GET();

    expect(createClient).toHaveBeenCalledWith('http://localhost:54321', 'legacy-anon');
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: 'Could not load strawberry varieties.' });
  });
});
