'use client';

import Link from 'next/link';
import { Sprout, ArrowRight } from 'lucide-react';
import RequireAuth from '../RequireAuth';
import { useLang } from '../providers/LanguageProvider';

const T = {
  title: { fi: 'Tunneliviljely', en: 'Tunnel System' },
  intro: {
    fi: 'Valitse mansikalle sopiva tunnelityyppi. Tavallisessa korkeassa tunnelissa viljelijä voi kävellä ja työskennellä kasvuston alla; matalatunneli suojaa yksittäistä riviä.',
    en: 'Choose a tunnel type for strawberries. A walk-in high tunnel lets a grower enter and work around the crop, while a low tunnel covers an individual row.',
  },
  ordinary: { fi: 'Tavallinen tunneli', en: 'Ordinary Tunnel' },
  ordinaryText: {
    fi: 'Korkea, sisään käveltävä tunneli kasvuston hoitoon ja sadonkorjuuseen.',
    en: 'A walk-in high tunnel with room to tend the crop and harvest.',
  },
  low: { fi: 'Matalatunneli', en: 'Low Tunnel System' },
  lowText: {
    fi: 'Mansikkarivin ylle asennettava matala kaari- ja katejärjestelmä.',
    en: 'A low hoop-and-cover system fitted over a strawberry row.',
  },
  open: { fi: 'Avaa opas', en: 'Open guide' },
};

function TunnelCard({ href, title, text, tr }) {
  return (
    <Link href={href} className="group flex flex-col justify-between rounded-2xl border border-emerald-200 bg-white/90 p-6 shadow-sm transition hover:border-emerald-500 hover:shadow-md">
      <div>
        <h2 className="text-lg font-bold text-emerald-900">{tr(title)}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">{tr(text)}</p>
      </div>
      <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-emerald-700">
        {tr(T.open)} <ArrowRight size={16} className="transition group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

export default function TunnelSystemContent() {
  const { tr } = useLang();

  return (
    <RequireAuth>
      <div className="space-y-6">
        <header>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-emerald-900">
            <Sprout size={26} className="text-emerald-700" />
            {tr(T.title)}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-600">{tr(T.intro)}</p>
        </header>
        <div className="grid gap-4 sm:grid-cols-2">
          <TunnelCard href="/tunnel-system/ordinary" title={T.ordinary} text={T.ordinaryText} tr={tr} />
          <TunnelCard href="/low-tunnel" title={T.low} text={T.lowText} tr={tr} />
        </div>
      </div>
    </RequireAuth>
  );
}
