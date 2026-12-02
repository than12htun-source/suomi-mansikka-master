'use client';

import { ExternalLink, Sprout } from 'lucide-react';
import RequireAuth from '../RequireAuth';
import { useLang } from '../providers/LanguageProvider';

const T = {
  title: { fi: 'Matalatunneliviljely', en: 'Low Tunnel System' },
  pageDescription: {
    fi: 'Matalatunnelilla voi suojata mansikkariviä ja tutkia vaikutusta paikallisissa oloissa. Aloita pienellä, avoimeen vertailuriviin perustuvalla kokeella.',
    en: 'Use a low tunnel to shelter a strawberry row and measure its effect under local conditions. Start with a small trial and an uncovered comparison row.',
  },
  intro: {
    fi: 'Matalatunneli on mansikkarivin ylle kaarien varaan asennettava, yleensä kausittainen kate. Se voi suojata kasvustoa sateelta ja tuulelta sekä auttaa aikaistamaan tai jatkamaan satoa. USDA:n tutkimuksissa uudelleen kukkivia lajikkeita ja kalvoja testattiin Yhdysvaltain keski-Atlantin alueella; tuloksia ei voi suoraan siirtää Suomen oloihin.',
    en: 'A low tunnel is a seasonal cover fitted over a strawberry row on hoops. It can shelter plants from rain and wind and may help advance or extend harvest. USDA research tested repeat-fruiting cultivars and films in the US Mid-Atlantic; those results do not transfer directly to Finnish conditions.',
  },
  local: {
    fi: 'Kokeiltava menetelmä, ei valmis suomalainen resepti. Luke kehittää parhaillaan tunnelimansikan viljelykäytäntöjä Etelä-Suomessa.',
    en: 'A technique to trial, not a ready-made Finnish recipe. Luke is currently developing tunnel strawberry production practices in southern Finland.',
  },
  pilot: { fi: 'Pieni vertailukoe', en: 'A small comparison trial' },
  pilotSteps: [
    { fi: 'Vertaa saman lajikkeen ja taimierän katettua ja avointa riviä.', en: 'Compare a covered row with an open row of the same cultivar and plant batch.' },
    { fi: 'Tuuleta lämpiminä päivinä ja varmista pölyttäjien pääsy kukille.', en: 'Ventilate on warm days and keep flowers accessible to pollinators.' },
    { fi: 'Kirjaa sato, poiminnan aloitus, tautihavainnot, työaika ja sää.', en: 'Record yield, first harvest, disease observations, labor and weather.' },
  ],
  covered: { fi: 'Kate ja kaaret', en: 'Cover and hoops' },
  open: { fi: 'Avoin vertailurivi', en: 'Open comparison row' },
  coveredNote: { fi: 'Kaaret ja kate mansikkarivin yll\u00e4', en: 'Hoops and cover over the crop row' },
  openNote: { fi: 'Sama penkki ja tihkuletku ilman katetta', en: 'Same bed and drip line, left uncovered' },
  sources: [
    { href: 'https://www.ars.usda.gov/research/publications/publication/?seqNo115=368394', label: { fi: 'USDA: matalatunnelin mansikkatutkimus', en: 'USDA: low-tunnel strawberry study' } },
    { href: 'https://www.luke.fi/en/projects/ravinnehyoty', label: { fi: 'Luke: tunneliviljelyn kehitystyö Suomessa', en: 'Luke: tunnel production research in Finland' } },
    { href: 'https://directives.nrcs.usda.gov/sites/default/files2/1723052016/Subpart%20T%20-%20Urban%20Agriculture.pdf', label: { fi: 'USDA NRCS: matalatunnelien rakenne ja käyttö (PDF)', en: 'USDA NRCS: low tunnel construction and use (PDF)' } },
  ],
};

function RowDiagram({ covered, label, note }) {
  return (
    <figure className="min-w-0 rounded-xl border border-emerald-200 bg-white p-3">
      <figcaption className="text-center text-xs font-bold text-emerald-900 mb-2">{label}</figcaption>
      <svg viewBox="0 0 360 180" role="img" aria-label={label} className="w-full h-auto">
        <rect x="16" y="137" width="328" height="28" rx="7" fill="#d6b894" />
        <path d="M16 145 Q75 136 130 145 T244 145 T344 145" fill="none" stroke="#9a7655" strokeWidth="2" />
        {covered && <path d="M38 140 C38 38 322 38 322 140" fill="#d9f4ea" fillOpacity=".58" stroke="#059669" strokeWidth="4" />}
        {covered && [82, 180, 278].map((x) => (
          <path key={x} d={`M${x} 139 C${x} 93 ${x + (x < 180 ? 23 : -23)} 61 ${x + (x < 180 ? 45 : -45)} 52`} fill="none" stroke="#6b7280" strokeWidth="2.5" />
        ))}
        {[72, 126, 180, 234, 288].map((x, i) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M0 139 C-3 122 -10 114 -17 110 M0 139 C4 121 11 114 18 110 M0 139 C-2 121 0 113 0 105" fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="-17" cy="109" rx="9" ry="4" transform="rotate(25 -17 109)" fill="#4ade80" />
            <ellipse cx="18" cy="109" rx="9" ry="4" transform="rotate(-25 18 109)" fill="#4ade80" />
            <ellipse cx="0" cy="104" rx="8" ry="4" fill="#22c55e" />
            {i % 2 === 0 && <circle cx="8" cy="127" r="4" fill="#ef4444" stroke="#b91c1c" strokeWidth="1" />}
          </g>
        ))}
        <path d="M42 157 H318" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
        {[84, 138, 192, 246, 300].map((x) => <circle key={x} cx={x} cy="157" r="2.5" fill="#0369a1" />)}
        {covered && <path d="M322 126 v12 h-12" fill="none" stroke="#047857" strokeWidth="2" />}
      </svg>
      <p className="text-[11px] text-slate-500 text-center mt-1">{note}</p>
    </figure>
  );
}

export default function LowTunnelContent() {
  const { tr } = useLang();

  return (
    <RequireAuth>
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-bold text-emerald-900 flex items-center gap-2">
            <Sprout size={26} className="text-emerald-700" />
            {tr(T.title)}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">{tr(T.pageDescription)}</p>
        </header>
        <article className="bg-white/95 rounded-2xl p-6 border border-emerald-300 shadow-sm">
          <div className="grid lg:grid-cols-[1fr_1fr] gap-6 items-center">
        <div>
          <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900 mb-3">
            {tr({ fi: 'Kokeiltava viljelytekniikka', en: 'Technique to trial' })}
          </span>
          <p className="text-sm text-slate-700 leading-relaxed mt-2">{tr(T.intro)}</p>
          <p className="text-xs text-amber-950 bg-amber-50 border border-amber-200 rounded-xl p-3 mt-3 leading-relaxed">{tr(T.local)}</p>
          <h4 className="text-sm font-bold text-slate-900 mt-4 mb-2">{tr(T.pilot)}</h4>
          <ol className="space-y-1.5 text-xs text-slate-700 list-decimal list-inside">
            {T.pilotSteps.map((step) => <li key={step.en}>{tr(step)}</li>)}
          </ol>
        </div>
        <div className="grid grid-cols-2 gap-3 items-start" aria-label={tr({ fi: 'Matalatunnelin ja avoimen vertailurivin kaaviot', en: 'Low tunnel and open comparison row diagrams' })}>
          <RowDiagram covered label={tr(T.covered)} note={tr(T.coveredNote)} />
          <RowDiagram label={tr(T.open)} note={tr(T.openNote)} />
        </div>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 mt-5 pt-4 border-t border-emerald-100">
        {T.sources.map((source) => (
          <li key={source.href}>
            <a className="inline-flex items-center gap-1 text-xs text-emerald-800 underline underline-offset-2 hover:text-emerald-950" href={source.href} target="_blank" rel="noreferrer">
              {tr(source.label)} <ExternalLink size={12} />
            </a>
          </li>
        ))}
          </ul>
        </article>
      </div>
    </RequireAuth>
  );
}
