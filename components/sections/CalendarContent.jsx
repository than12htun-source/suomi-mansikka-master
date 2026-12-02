'use client';

import { useLang } from '../providers/LanguageProvider';
import { AGRONOMIC_PRACTICE_SOURCES, CROPPING_CALENDAR } from '@/lib/data';

// Content lives in lib/data/calendar.js. Edit that file to change the calendar entries.
export default function CalendarContent() {
  const { tr } = useLang();

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {CROPPING_CALENDAR.map((item, idx) => (
        <div key={idx} className="bg-white/90 p-6 rounded-2xl border border-emerald-200 shadow-sm">
          <span className="text-xs font-mono font-bold text-emerald-800 px-3 py-1 bg-emerald-200/70 rounded-full border border-emerald-300">
            {tr(item.month)}
          </span>
          <h2 className="text-base font-bold text-slate-900 mt-3 mb-2">{tr(item.title)}</h2>
          <p className="text-sm text-slate-700 leading-relaxed">{tr(item.actions)}</p>
          <div className="mt-5 pt-4 border-t border-emerald-100">
            <h3 className="text-sm font-bold text-emerald-900 mb-2">
              {tr({ fi: 'Suositeltu viljelykäytäntö', en: 'Recommended agronomic practice' })}
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{tr(item.practice)}</p>
          </div>
        </div>
      ))}
      <section className="md:col-span-2 bg-white/80 p-5 rounded-2xl border border-emerald-200">
        <h2 className="font-bold text-slate-900 mb-3">
          {tr({ fi: 'Suomalaiset lähteet', en: 'Finnish guidance sources' })}
        </h2>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {AGRONOMIC_PRACTICE_SOURCES.map((source) => (
            <li key={source.href}>
              <a className="text-sm text-emerald-800 underline underline-offset-2 hover:text-emerald-950" href={source.href} target="_blank" rel="noreferrer">
                {tr(source.title)}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
