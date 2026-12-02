'use client';

import { ExternalLink } from 'lucide-react';
import { useLang } from '../providers/LanguageProvider';
import { LINKS } from '@/lib/data';

// Data: lib/data/links.js — add a new { href, title, desc: { fi, en } } object to add a link.
export default function LinksContent() {
  const { tr } = useLang();

  return (
    <div className="space-y-4">
      {LINKS.map((l) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between bg-white/90 p-5 rounded-2xl border border-emerald-200 hover:border-emerald-500 transition group shadow-sm"
        >
          <div>
            <h2 className="font-bold text-base text-slate-900 group-hover:text-emerald-800">{l.title}</h2>
            <p className="text-xs text-slate-600 mt-1">{tr(l.desc)}</p>
          </div>
          <ExternalLink size={20} className="text-emerald-600 shrink-0 ml-3" />
        </a>
      ))}
    </div>
  );
}
