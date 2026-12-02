'use client';

import LoginCard from './LoginCard';
import SectionCard from './SectionCard';
import WeatherCard from './WeatherCard';
import { useLang } from '../providers/LanguageProvider';
import { SECTIONS } from '@/lib/sections';
import { APP_NAME } from '@/lib/config';

const T = {
  tagline: {
    fi: 'Käytännöllinen opas suomalaiseen mansikanviljelyyn: kalenteri, lajikkeet, maa ja vesi sekä kasvinsuojelu.',
    en: 'A practical guide to Finnish strawberry growing: calendar, varieties, soil and water, and crop protection.',
  },
  choose: { fi: 'Valitse osio', en: 'Choose a section' },
};

export default function HomeContent() {
  const { tr } = useLang();

  return (
    <div className="grid lg:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)] gap-8 items-start">
      <div className="space-y-7 min-w-0">
        <section>
          <div className="text-5xl mb-2" aria-hidden="true">🍓</div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-emerald-900 leading-tight">{APP_NAME}</h1>
          <p className="text-base text-slate-700 mt-2 max-w-xl leading-relaxed">{tr(T.tagline)}</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-emerald-900 mb-4">{tr(T.choose)}</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {SECTIONS.map((s) => <SectionCard key={s.id} section={s} />)}
          </div>
        </section>
      </div>

      <aside className="space-y-6">
        <LoginCard />
        <WeatherCard compact />
      </aside>
    </div>
  );
}
