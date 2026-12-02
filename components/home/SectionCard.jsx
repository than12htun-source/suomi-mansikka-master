'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useLang } from '../providers/LanguageProvider';

export default function SectionCard({ section }) {
  const { tr } = useLang();
  const Icon = section.icon;

  return (
    <Link
      href={section.href}
      className="group flex flex-col justify-between bg-white/90 rounded-2xl p-6 border border-emerald-200 shadow-sm hover:border-emerald-500 hover:shadow-md transition"
    >
      <div>
        <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 mb-4">
          <Icon size={26} />
        </span>
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-800">{tr(section.title)}</h3>
        <p className="text-sm text-slate-600 mt-1 leading-relaxed">{tr(section.desc)}</p>
      </div>
      <span className="mt-5 flex items-center gap-1 text-sm font-bold text-emerald-700">
        {tr({ fi: 'Avaa', en: 'Open' })}
        <ArrowRight size={16} className="group-hover:translate-x-1 transition" />
      </span>
    </Link>
  );
}
