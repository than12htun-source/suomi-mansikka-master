'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '@/lib/config';
import { emailSchema } from '@/lib/schemas';

// SIMPLE "LOGIN WITH EMAIL" (demo level)
// The email is only remembered in this browser (localStorage). There is no password and
// no server check, so this is NOT real security.
//
// To move to real authentication later (e.g. Auth.js magic link, Supabase, Firebase),
// replace the bodies of login() and logout() below. The rest of the app only uses
// useAuth() -> { user, ready, login, logout }, so nothing else has to change.

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false); // false until storage has been read

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.user);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.email) setUser(parsed);
      }
    } catch {}
    setReady(true);
  }, []);

  // Returns { ok: true } or { ok: false, error: 'invalid-email' }
  const login = useCallback(async (email) => {
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return { ok: false, error: 'invalid-email' };
    const next = { email: parsed.data, loggedInAt: new Date().toISOString() };
    setUser(next);
    try {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(next));
    } catch {}
    return { ok: true };
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.user);
    } catch {}
  }, []);

  const value = useMemo(() => ({ user, ready, login, logout }), [user, ready, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
