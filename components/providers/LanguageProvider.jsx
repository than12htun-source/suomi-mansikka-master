'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LANG, LANGUAGES, STORAGE_KEYS } from '@/lib/config';
import { pick } from '@/lib/i18n';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(DEFAULT_LANG);

  // Restore the saved language after the first render (storage can be blocked, so try/catch).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.lang);
      if (saved && LANGUAGES.some((l) => l.code === saved)) setLangState(saved);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((code) => {
    setLangState(code);
    try {
      localStorage.setItem(STORAGE_KEYS.lang, code);
    } catch {}
  }, []);

  // tr({ fi: '…', en: '…' }) -> text in the current language (falls back to English).
  const tr = useCallback((obj) => pick(obj, lang), [lang]);

  const value = useMemo(() => ({ lang, setLang, tr }), [lang, setLang, tr]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used inside <LanguageProvider>');
  return ctx;
}
