'use client';

import { useState } from 'react';
import { CheckCircle2, LogOut, Mail } from 'lucide-react';
import { useAuth } from '../providers/AuthProvider';
import { useLang } from '../providers/LanguageProvider';

const T = {
  title: { fi: 'Kirjaudu sähköpostilla', en: 'Log in with email' },
  label: { fi: 'Sähköpostiosoite', en: 'Email address' },
  button: { fi: 'Kirjaudu', en: 'Log in' },
  invalid: { fi: 'Anna kelvollinen sähköpostiosoite.', en: 'Please enter a valid email address.' },
  note: {
    fi: 'Esimerkkikirjautuminen: sähköposti tallennetaan vain tähän selaimeen. Salasanaa ei tarvita.',
    en: 'Demo login: your email is stored only in this browser. No password is needed.',
  },
  welcome: { fi: 'Tervetuloa!', en: 'Welcome!' },
  hint: { fi: 'Valitse osio alta.', en: 'Choose a section below.' },
  logout: { fi: 'Kirjaudu ulos', en: 'Log out' },
};

export default function LoginCard() {
  const { user, ready, configured, login, logout } = useAuth();
  const { tr } = useLang();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await login(email);
    setBusy(false);
    if (res.ok) {
      setEmail('');
      setSent(true);
    } else if (res.error === 'invalid-email') {
      setError(tr(T.invalid));
    } else {
      setError(res.error === 'not-configured'
        ? 'Supabase is not configured. Add its URL and publishable key to .env.local.'
        : 'Could not send the sign-in link. Check your Supabase email settings and try again.');
    }
  };

  return (
    <div className="bg-white/90 rounded-2xl p-6 border border-emerald-200 shadow-sm w-full max-w-md">
      {!ready ? (
        <div className="h-40" aria-hidden="true" />
      ) : !configured ? (
        <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-4">
          Supabase authentication is not configured. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env.local</code>.
        </p>
      ) : user ? (
        <div className="text-center py-2">
          <CheckCircle2 size={36} className="mx-auto text-emerald-600 mb-2" />
          <h2 className="text-lg font-bold text-emerald-900">{tr(T.welcome)}</h2>
          <p className="text-sm text-slate-700 font-medium break-all mt-1">{user.email}</p>
          <p className="text-sm text-slate-600 mt-1">{tr(T.hint)}</p>
          <button
            onClick={logout}
            className="mt-4 inline-flex items-center gap-2 border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold px-4 py-2 rounded-xl text-sm"
          >
            <LogOut size={16} />
            {tr(T.logout)}
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate>
          <h2 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
            <Mail size={20} className="text-emerald-700" />
            {tr(T.title)}
          </h2>
          <label htmlFor="login-email" className="text-sm font-semibold text-slate-700 block mb-1">
            {tr(T.label)}
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'login-error' : undefined}
            className="w-full bg-emerald-50 border border-emerald-300 rounded-xl p-3 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
          {error && (
            <p id="login-error" role="alert" className="text-sm text-rose-700 mt-2 font-medium">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="mt-4 w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-3 rounded-xl text-sm shadow-sm"
          >
            {busy ? 'Sending…' : tr(T.button)}
          </button>
          {sent && <p role="status" className="text-sm text-emerald-800 mt-3">Check your email for a sign-in link.</p>}
          <p className="text-xs text-slate-500 mt-3 leading-relaxed">Enter your email and Supabase will send you a one-time sign-in link.</p>
        </form>
      )}
    </div>
  );
}
