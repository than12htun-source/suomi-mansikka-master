'use client';

import Link from 'next/link';
import { ArrowLeft, Sprout } from 'lucide-react';
import RequireAuth from '../RequireAuth';
import { useLang } from '../providers/LanguageProvider';

const T = {
  title: { fi: 'Tavallinen tunneli: korkea tunneli', en: 'Ordinary Tunnel: Walk-in High Tunnel' },
  intro: {
    fi: 'Korkea tunneli on katettu viljelytila, johon ihminen voi mennä sisään ja työskennellä kasvuston ympärillä. Se antaa suojaa sateelta ja tuulelta, mutta lämpötilaa ja kosteutta pitää seurata aktiivisesti.',
    en: 'A high tunnel is a covered growing space that a person can enter and work in around the crop. It shelters plants from rain and wind, while temperature and humidity still need active monitoring.',
  },
  heading: { fi: 'Työskentely ja kasvuston hoito', en: 'Working in and managing the tunnel' },
  diagramTitle: { fi: 'Sisään käveltävä korkea tunneli', en: 'Walk-in high tunnel' },
  diagramNote: { fi: 'Käytävä jättää tilaa kasvuston hoitoon ja poimintaan.', en: 'A central path leaves room to tend the crop and harvest.' },
  diagramDesc: { fi: 'Poikkileikkaus korkeasta tunnelista, jossa mansikkapenkit ovat käytävän molemmin puolin ja ihminen seisoo keskellä.', en: 'Cross-section of a high tunnel with strawberry beds on both sides and a person standing in the central aisle.' },
  steps: [
    { fi: 'Varaa käytävät niin, että kasvustoa voi hoitaa, tarkkailla ja poimia marjat tallaamatta penkkejä.', en: 'Leave paths wide enough to tend and inspect plants and harvest without stepping on the beds.' },
    { fi: 'Tuuleta avaamalla sivuja tai päätyjä lämpiminä ja kosteina jaksoina. Sulje tai säädä aukkoja sään mukaan.', en: 'Ventilate by opening sides or ends during warm, humid periods. Adjust openings as weather changes.' },
    { fi: 'Järjestä kastelu niin, että vesi menee juuristolle. Tarkista maan kosteus myös katteen alta.', en: 'Irrigate the root zone and check soil moisture beneath the mulch.' },
    { fi: 'Tarkkaile kukintaa ja pölyttäjien pääsyä. Tunneli voi rajoittaa pölytystä, jos aukot pidetään suljettuina.', en: 'Monitor flowering and pollinator access. A tunnel can limit pollination if openings remain closed.' },
    { fi: 'Kirjaa lämpötila, kosteus, sadon aloitus ja työmäärä. Vertaa tuloksia avomaan tai muun tunnelin kanssa ennen laajentamista.', en: 'Record temperature, humidity, first harvest, and labor. Compare results with an open field or another tunnel before scaling up.' },
  ],
  note: {
    fi: 'Tunneli voi kuumentua nopeasti ja kerätä kosteutta. Tarkkaile olosuhteita päivittäin ja noudata tunnelin valmistajan turvallisuusohjeita.',
    en: 'Tunnels can heat up quickly and trap humidity. Check conditions daily and follow the tunnel manufacturer’s safety guidance.',
  },
  back: { fi: 'Takaisin tunnelijärjestelmiin', en: 'Back to Tunnel System' },
};

function HighTunnelDiagram({ tr }) {
  return (
    <figure className="min-w-0 rounded-xl border border-emerald-200 bg-white p-3">
      <figcaption className="mb-2 text-center text-xs font-bold text-emerald-900">{tr(T.diagramTitle)}</figcaption>
      <svg viewBox="0 0 360 220" role="img" aria-labelledby="high-tunnel-title high-tunnel-desc" className="h-auto w-full">
        <title id="high-tunnel-title">{tr(T.diagramTitle)}</title>
        <desc id="high-tunnel-desc">{tr(T.diagramDesc)}</desc>
        <path d="M24 185 C24 35 336 35 336 185 Z" fill="#d9f4ea" fillOpacity=".58" stroke="#059669" strokeWidth="4" />
        <path d="M24 185 H336" stroke="#6b7280" strokeWidth="3" />
        <path d="M38 178 Q92 163 148 178 V190 H38 Z" fill="#d6b894" />
        <path d="M212 178 Q268 163 322 178 V190 H212 Z" fill="#d6b894" />
        {[62, 91, 120, 240, 269, 298].map((x, i) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M0 177 C-2 159 -9 151 -15 148 M0 177 C3 159 10 151 16 148 M0 177 V143" fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="-15" cy="147" rx="8" ry="4" transform={`rotate(25 -15 147)`} fill="#4ade80" />
            <ellipse cx="16" cy="147" rx="8" ry="4" transform="rotate(-25 16 147)" fill="#4ade80" />
            <ellipse cx="0" cy="142" rx="7" ry="4" fill="#22c55e" />
            {i % 2 === 0 && <circle cx="8" cy="167" r="4" fill="#ef4444" stroke="#b91c1c" strokeWidth="1" />}
          </g>
        ))}
        <g aria-hidden="true" stroke="#14532d" strokeWidth="5" strokeLinecap="round" fill="none">
          <circle cx="180" cy="105" r="10" fill="#f3c9a5" stroke="none" />
          <path d="M180 117 V151 M178 126 L159 139 M182 126 L201 139 M180 151 L168 177 M180 151 L193 177" />
        </g>
        <path d="M42 197 H318" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
        {[76, 132, 228, 284].map((x) => <circle key={x} cx={x} cy="197" r="2.5" fill="#0369a1" />)}
      </svg>
      <p className="mt-1 text-center text-[11px] text-slate-500">{tr(T.diagramNote)}</p>
    </figure>
  );
}

export default function OrdinaryTunnelContent() {
  const { tr } = useLang();

  return (
    <RequireAuth>
      <article className="max-w-4xl space-y-5">
        <header>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-emerald-900">
            <Sprout size={26} className="text-emerald-700" />
            {tr(T.title)}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{tr(T.intro)}</p>
        </header>
        <section className="rounded-2xl border border-emerald-200 bg-white/90 p-5 shadow-sm">
          <div className="grid items-start gap-5 lg:grid-cols-[1.1fr_.9fr]">
            <div>
              <h2 className="font-bold text-emerald-900">{tr(T.heading)}</h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                {T.steps.map((step) => <li key={step.en}>{tr(step)}</li>)}
              </ol>
            </div>
            <HighTunnelDiagram tr={tr} />
          </div>
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">{tr(T.note)}</p>
        </section>
        <Link href="/tunnel-system" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 underline underline-offset-2">
          <ArrowLeft size={16} /> {tr(T.back)}
        </Link>
      </article>
    </RequireAuth>
  );
}
