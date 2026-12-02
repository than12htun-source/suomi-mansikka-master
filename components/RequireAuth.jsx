'use client';

import Link from 'next/link';
import { Lock } from 'lucide-react';
import { useAuth } from './providers/AuthProvider';
import { useLang } from './providers/LanguageProvider';
import { REQUIRE_LOGIN } from '@/lib/config';

const T = {
  title: { fi: 'Kirjautuminen vaaditaan', en: 'Login required' },
  text: { fi: 'Kirjaudu sisään sähköpostilla etusivulla nähdäksesi tämän osion.', en: 'Log in with your email on the home page to view this section.' },
  go: { fi: 'Siirry etusivulle', en: 'Go to the home page' },
};

// Wraps a page. Does nothing unless REQUIRE_LOGIN is true in lib/config.js.
export default function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const { tr } = useLang();

  if (!REQUIRE_LOGIN) return children;
  if (!ready) return null;
  if (user) return children;

  return (
    <div className="max-w-md mx-auto bg-white/90 rounded-2xl p-8 border border-emerald-200 shadow-sm text-center">
      <Lock size={36} className="mx-auto text-emerald-600 mb-3" />
      <h2 className="text-lg font-bold text-emerald-900 mb-1">{tr(T.title)}</h2>
      <p className="text-sm text-slate-600 mb-5">{tr(T.text)}</p>
      <Link href="/" className="inline-block bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2.5 rounded-xl text-sm">
        {tr(T.go)}
      </Link>
    </div>
  );
}
