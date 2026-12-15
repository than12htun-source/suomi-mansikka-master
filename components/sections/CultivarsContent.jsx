'use client';

import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLang } from '../providers/LanguageProvider';
import { ZONES_EXPLANATION } from '@/lib/data';
import { getCultivarPhoto } from '@/lib/data/cultivars';

const T = {
  zonesTitle: { fi: 'Suomen viralliset kasvuvy\u00f6hykkeet (I\u2013VIII)', en: 'Official Finnish Growing Zones (I\u2013VIII)' },
  zonesText: { fi: 'Suomen virallisessa jaossa on kahdeksan vy\u00f6hykett\u00e4. Vy\u00f6hyke I jakautuu osa-alueisiin 1A ja 1B.', en: 'Finland has eight official growing zones. Zone I is divided into subzones 1A and 1B.' },
  zoneMapAlt: { fi: 'Ilmatieteen laitoksen Suomen kasvuvy\u00f6hykekartta', en: 'Finnish growing-zone map from the Finnish Meteorological Institute' },
  mapLink: { fi: 'Avaa kartan l\u00e4hde: Ilmatieteen laitos', en: 'Open map source: Finnish Meteorological Institute' },
  mapCaution: { fi: 'Kartta kuvaa ensisijaisesti hedelm\u00e4puiden ja puuvartisten koristekasvien menestymist\u00e4. Se ei ole mansikan lajikesuositus.', en: 'The map primarily describes conditions for fruit trees and woody ornamental plants. It is not a strawberry cultivar recommendation.' },
  listTitle: { fi: 'Mansikkalajiketta Suomen oloihin', en: 'Recommended Strawberry Varieties' },
  listText: {
    fi: 'Valikoima varhaisia, keski- ja my\u00f6h\u00e4isi\u00e4 lajikkeita sek\u00e4 Suomessa viljeltyj\u00e4 ja pohjoismaisiin oloihin jalostettuja vaihtoehtoja. Lista ei ole virallinen paremmuusj\u00e4rjestys: sopivin lajike riippuu kasvupaikasta, k\u00e4ytt\u00f6tarkoituksesta ja saatavilla olevista terveist\u00e4 taimista.',
    en: 'A selection of early, mid- and late-season cultivars, including varieties grown in Finland and bred for Nordic conditions. This is not an official ranking: the best fit depends on your site, intended use and the availability of healthy plants.',
  },
  cultivarNote: {
    fi: 'Alla n\u00e4kyvi\u00e4 pakkasenkestol\u00e4mp\u00f6tiloja ei ole varmennettu, eik\u00e4 niit\u00e4 pid\u00e4 k\u00e4ytt\u00e4\u00e4 lajikkeiden vertailuun. Talvehtimiseen vaikuttavat my\u00f6s kasvupaikka, lumipeite, kasvuston kunto ja talvisuojaus. Kasvuvy\u00f6hykekartta on yleisohje, ei mansikan lajikesuositus.',
    en: 'The cold-hardiness temperatures shown below are unverified and should not be used to rank cultivars. Winter survival also depends on site, snow cover, plant health and winter protection. The growing-zone map is general guidance, not a strawberry cultivar recommendation.',
  },
  selectionTitle: { fi: 'N\u00e4in valitset lajikkeen', en: 'How to choose a cultivar' },
  compareTitle: { fi: 'Vertaa lajikkeita rinnakkain', en: 'Compare varieties side by side' },
  compareText: { fi: 'Valitse enint\u00e4\u00e4n kolme lajiketta vertailuun.', en: 'Choose up to three varieties to compare.' },
  addCompare: { fi: 'Lis\u00e4\u00e4 vertailuun', en: 'Add to compare' },
  removeCompare: { fi: 'Poista vertailusta', en: 'Remove from compare' },
  compareOrigin: { fi: 'Alkuper\u00e4', en: 'Origin' },
  compareSeason: { fi: 'Satokausi', en: 'Season' },
  compareDescription: { fi: 'Kuvaus', en: 'Description' },
  compareHardiness: { fi: 'Pakkasenkesto (varmentamaton)', en: 'Cold hardiness (unverified)' },
  noData: { fi: 'Ei tietoa', en: 'Not available' },
  selectionCards: [
    { title: { fi: 'Pidenn\u00e4 satokautta', en: 'Extend the harvest season' }, text: { fi: 'Yhdist\u00e4 aikaisia, keskikautisia ja my\u00f6h\u00e4isi\u00e4 lajikkeita. Kypsymisajat vaihtelevat alueen, vuoden ja viljelytavan mukaan, joten paikalliset kokemukset ovat arvokkaita.', en: 'Combine early, mid-season and late cultivars. Ripening dates vary with region, year and growing method, so local experience is valuable.' } },
    { title: { fi: 'Valitse k\u00e4ytt\u00f6tarkoituksen mukaan', en: 'Match the intended use' }, text: { fi: 'Mieti, poimitaanko marjat tuorek\u00e4ytt\u00f6\u00f6n, itsepoimintaan, pakastukseen vai jalostukseen. Marjan kiinteys, maku, koko ja s\u00e4ilyvyys ovat lajikekohtaisia.', en: 'Decide whether berries are for fresh eating, pick-your-own, freezing or processing. Firmness, flavor, size and shelf life differ by cultivar.' } },
    { title: { fi: 'Huomioi kasvupaikka ja taudit', en: 'Consider site and disease pressure' }, text: { fi: 'Suosi terveit\u00e4 taimia ja selvitt\u00e4 lajikkeen talvehtimisesta sek\u00e4 tautialttiudesta omalla alueellasi. Ruokavirasto mainitsee Lumottaren h\u00e4rm\u00e4\u00e4 kest\u00e4v\u00e4ksi ja Polkan h\u00e4rm\u00e4lle alttiiksi.', en: 'Use healthy plants and check local experience of winter survival and disease susceptibility. The Finnish Food Authority lists Lumotar as powdery mildew resistant and Polka as susceptible.' } },
  ],
  sourcesTitle: { fi: 'Lajiketiedon l\u00e4hteet', en: 'Cultivar information sources' },
  sources: [
    { href: 'https://www.luke.fi/fi/kotimaisella-mansikanjalostuksella-varmistetaan-terveet-pohjoisessa-menestyvat-taimet', label: { fi: 'Luke: kotimainen mansikanjalostus', en: 'Luke: Finnish strawberry breeding' } },
    { href: 'https://www.proagria.fi/uploads/ProAgria/Ita-Suomi/Hedelman-ja-marjanviljelijain-liiton-ajankohtaista-Marjanviljelypaiva-6.2.2025-ID-581393.pdf', label: { fi: 'ProAgria: viljelij\u00e4kyselyn lajikkeet 2024 (PDF)', en: 'ProAgria: cultivars in the 2024 grower survey (PDF)' } },
    { href: 'https://www.ruokavirasto.fi/kasvit/kasvitaudit-ja-tuholaiset/kasvintuhoojahaku/laatutuhoojat/mansikan-harma/', label: { fi: 'Ruokavirasto: mansikan h\u00e4rm\u00e4 ja lajikealttius', en: 'Finnish Food Authority: powdery mildew and cultivar susceptibility' } },
  ],
  featured: { fi: 'Esimerkkin\u00e4 t\u00e4ss\u00e4 oppaassa', en: 'Highlighted in this guide' },
};

const GROWING_ZONE_MAP = 'https://www.ilmatieteenlaitos.fi/hli0qi7fbbos/1pB8ouLVsX8QOAP66lBU0M/9f386c5e71e4f70a2c445b10b56d24b6/71d83cce-3e8d-45a0-8076-b3c948e6a251.gif?fm=jpg&q=90&w=900';
const GROWING_ZONE_SOURCE = 'https://www.ilmatieteenlaitos.fi/kasvuvyohykkeet';

// Data: lib/data/zones.js and lib/data/cultivars.js
export default function CultivarsContent() {
  const { tr } = useLang();
  const [cultivars, setCultivars] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [comparisonIds, setComparisonIds] = useState([]);

  const toggleComparison = (id) => {
    setComparisonIds((current) => current.includes(id)
      ? current.filter((selectedId) => selectedId !== id)
      : current.length < 3 ? [...current, id] : current);
  };
  const comparisonCultivars = comparisonIds
    .map((id) => cultivars.find((cultivar) => cultivar.id === id))
    .filter(Boolean);

  useEffect(() => {
    fetch('/api/cultivars')
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load varieties');
        return response.json();
      })
      .then(setCultivars)
      .catch(() => setLoadError(true));
  }, []);

  return (
    <div className="space-y-6">
      <section className="bg-white/90 rounded-2xl p-6 border border-emerald-200 shadow-sm">
        <h2 className="text-xl font-bold text-emerald-900 mb-2 flex items-center gap-2">
          <MapPin size={22} className="text-emerald-700" />
          {tr(T.zonesTitle)}
        </h2>
        <p className="text-sm text-slate-600 mb-4">{tr(T.zonesText)}</p>
        <div className="grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] gap-5 mb-5 items-start">
          <a href={GROWING_ZONE_SOURCE} target="_blank" rel="noreferrer" className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={GROWING_ZONE_MAP} alt={tr(T.zoneMapAlt)} className="block w-full h-auto rounded-xl border border-emerald-200" />
            <span className="text-sm font-semibold text-emerald-800 underline mt-2 inline-block">{tr(T.mapLink)}</span>
          </a>
          <p className="text-sm text-slate-700 bg-amber-50 border border-amber-200 rounded-xl p-4 leading-relaxed">{tr(T.mapCaution)}</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ZONES_EXPLANATION.map((z) => (
            <div key={z.zone} className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200">
              <span className="text-xs font-bold text-emerald-800 font-mono bg-emerald-200/60 px-2 py-0.5 rounded">{z.zone}</span>
              <h3 className="text-sm font-bold text-slate-900 mt-2 mb-1">{tr(z.area)}</h3>
              <p className="text-xs text-slate-600 leading-normal">{tr(z.desc)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white/90 rounded-2xl p-6 border border-emerald-200 shadow-sm">
        <h2 className="text-xl font-bold text-emerald-900 mb-2">{tr(T.listTitle)}</h2>
        <p className="text-sm text-slate-600 mb-6">{tr(T.listText)}</p>
        <p className="text-xs text-amber-950 bg-amber-50 border border-amber-200 rounded-xl p-3 mb-5">{tr(T.cultivarNote)}</p>
        <div className="mb-6">
          <h3 className="font-bold text-slate-900 mb-3">{tr(T.selectionTitle)}</h3>
          <div className="grid md:grid-cols-3 gap-3">
            {T.selectionCards.map((card) => (
              <div key={card.title.en} className="bg-white p-4 rounded-xl border border-emerald-200">
                <h4 className="text-sm font-bold text-emerald-900 mb-1">{tr(card.title)}</h4>
                <p className="text-xs text-slate-700 leading-relaxed">{tr(card.text)}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {loadError && <p className="text-sm text-red-700" role="alert">{tr({ en: 'Could not load varieties. Check the Supabase connection and try again.', fi: 'Lajikkeita ei voitu ladata. Tarkista Supabase-yhteys ja yritä uudelleen.' })}</p>}
          {!loadError && cultivars.length === 0 && <p className="text-sm text-slate-600">{tr({ en: 'Loading varieties…', fi: 'Ladataan lajikkeita…' })}</p>}
          {cultivars.map((c) => (
            <div key={c.id} className="bg-emerald-50/70 rounded-xl p-3 border border-emerald-200 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={getCultivarPhoto(c)} alt={`${c.name} strawberry`} loading="lazy" className="w-full h-36 object-cover rounded-lg mb-3" />
              <Link href={`/cultivars/${c.id}`} className="block w-full text-left font-bold text-base text-emerald-950 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded px-1 py-1">
                {c.name}
              </Link>
              <button
                type="button"
                aria-pressed={comparisonIds.includes(c.id)}
                disabled={!comparisonIds.includes(c.id) && comparisonIds.length >= 3}
                onClick={() => toggleComparison(c.id)}
                className="mt-2 w-full rounded-lg border border-emerald-700 px-3 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {tr(comparisonIds.includes(c.id) ? T.removeCompare : T.addCompare)}
              </button>
            </div>
          ))}
        </div>
        {comparisonCultivars.length > 0 && (
          <section aria-labelledby="cultivar-comparison-title" className="mt-6 rounded-xl border border-emerald-200 bg-white p-4 sm:p-5">
            <div className="mb-4">
              <h3 id="cultivar-comparison-title" className="font-bold text-emerald-950">{tr(T.compareTitle)}</h3>
              <p className="mt-1 text-sm text-slate-600">{tr(T.compareText)}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[36rem] table-fixed border-collapse text-left text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="w-36 border-b border-emerald-200 p-3 text-slate-600"></th>
                    {comparisonCultivars.map((cultivar) => (
                      <th key={cultivar.id} scope="col" className="border-b border-emerald-200 p-3 text-base font-bold text-emerald-950">{cultivar.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['compareOrigin', (cultivar) => cultivar.origin],
                    ['compareSeason', (cultivar) => cultivar.season && tr(cultivar.season)],
                    ['compareHardiness', (cultivar) => cultivar.hardiness],
                    ['compareDescription', (cultivar) => cultivar.description && tr(cultivar.description)],
                  ].map(([label, valueFor]) => (
                    <tr key={label}>
                      <th scope="row" className="border-b border-emerald-100 p-3 align-top font-semibold text-slate-700">{tr(T[label])}</th>
                      {comparisonCultivars.map((cultivar) => (
                        <td key={cultivar.id} className="border-b border-emerald-100 p-3 align-top leading-relaxed text-slate-700">{valueFor(cultivar) || tr(T.noData)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        <div className="mt-6 pt-4 border-t border-emerald-100">
          <h3 className="text-sm font-bold text-slate-900 mb-2">{tr(T.sourcesTitle)}</h3>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {T.sources.map((source) => (
              <li key={source.href}>
                <a className="text-xs text-emerald-800 underline underline-offset-2 hover:text-emerald-950" href={source.href} target="_blank" rel="noreferrer">{tr(source.label)}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
