'use client';

import Link from 'next/link';
import { LogOut, User } from 'lucide-react';
import { useLang } from './providers/LanguageProvider';
import { useAuth } from './providers/AuthProvider';
import { APP_NAME, APP_VERSION, AUTHOR, LANGUAGES } from '@/lib/config';

const T = {
  logout: { fi: 'Kirjaudu ulos', en: 'Log out' },
};

export default function Header() {
  const { lang, setLang, tr } = useLang();
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-emerald-200 bg-white/90 sticky top-0 z-50 backdrop-blur-md shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap gap-3 justify-between items-center">
        <Link href="/" className="flex items-center space-x-3">
          <span className="text-3xl">🍓</span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xl text-emerald-800 leading-none">{APP_NAME}</span>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2 py-0.5 rounded-full border border-emerald-300">
                {APP_VERSION}
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-1 flex items-center gap-1">
              <User size={14} className="text-emerald-700" />
              <strong className="text-emerald-900">{AUTHOR}</strong>
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-2 text-sm bg-white border border-emerald-200 rounded-xl pl-3 pr-1.5 py-1">
              <span className="text-slate-700 max-w-[11rem] truncate" title={user.email}>
                {user.email}
              </span>
              <button
                onClick={logout}
                className="flex items-center gap-1 text-emerald-800 hover:bg-emerald-100 rounded-lg px-2 py-1 font-semibold"
                aria-label={tr(T.logout)}
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">{tr(T.logout)}</span>
              </button>
            </div>
          )}

          <div className="flex items-center bg-emerald-100 p-1.5 rounded-xl border border-emerald-300">
            {LANGUAGES.map(({ code, label }) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition ${lang === code ? 'bg-emerald-700 text-white shadow' : 'text-slate-700 hover:text-emerald-900'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
