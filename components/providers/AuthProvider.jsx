'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { emailSchema } from '@/lib/schemas';

const AuthContext = createContext(null);
let supabase;

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!supabase) supabase = createClient(url, key);
  return supabase;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [configured, setConfigured] = useState(false);

  useEffect(() => {
    const client = getSupabase();
    setConfigured(Boolean(client));
    if (!client) {
      setReady(true);
      return undefined;
    }

    let active = true;
    client.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) console.error('Unable to restore Supabase session:', error.message);
      setUser(data?.session?.user ?? null);
      setReady(true);
    });
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(async (email) => {
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return { ok: false, error: 'invalid-email' };
    const client = getSupabase();
    if (!client) return { ok: false, error: 'not-configured' };

    const { error } = await client.auth.signInWithOtp({
      email: parsed.data,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) return { ok: false, error: 'request-failed' };
    return { ok: true };
  }, []);

  const logout = useCallback(async () => {
    const client = getSupabase();
    if (!client) return { ok: false };
    const { error } = await client.auth.signOut();
    return { ok: !error };
  }, []);

  const value = useMemo(() => ({ user, ready, configured, login, logout }), [user, ready, configured, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
