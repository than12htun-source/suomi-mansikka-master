'use client';

import { useLang } from '../providers/LanguageProvider';
import { Sprout } from 'lucide-react';
import { AGRONOMIC_PRACTICE_SOURCES, CROPPING_CALENDAR } from '@/lib/data';

// Content lives in lib/data/calendar.js. Edit that file to change the calendar entries.
export default function CalendarContent() {
  const { tr } = useLang();

  return (
    <div className="space-y-6">
      <section className="bg-white/90 p-6 rounded-2xl border border-emerald-200 shadow-sm">
        <h2 className="text-xl font-bold text-emerald-900 mb-2 flex items-center gap-2">
          <Sprout size={22} className="text-emerald-700" />
          {tr({ fi: 'Mansikkakasvin ekologia', en: 'Strawberry plant ecology' })}
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          {tr({
            fi: 'Puutarhamansikka on monivuotinen ruohovartinen kasvi. Sen juuret ovat melko pinnassa ja kasvupiste sijaitsee kruunussa maanrajassa. Kasvi viihtyy aurinkoisella, vett\u00e4 l\u00e4p\u00e4isev\u00e4ll\u00e4 kasvupaikalla, jossa kosteus pysyy tasaisena mutta juuret eiv\u00e4t seiso vedess\u00e4. R\u00f6nsyt levitt\u00e4v\u00e4t kasvustoa, ja kukkien p\u00f6lyttyminen vaikuttaa marjojen muodostumiseen.',
            en: 'Garden strawberry is a perennial herbaceous plant. Its roots are relatively shallow, and its crown sits at soil level. It grows best in a sunny, well-drained site with steady moisture and no waterlogged roots. Runners spread the plant, and pollination of its flowers affects berry development.',
          })}
        </p>
      </section>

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
    </div>
  );
}
