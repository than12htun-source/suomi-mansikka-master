'use client';

import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLang } from '../providers/LanguageProvider';
import { getCultivarPhoto } from '@/lib/data/cultivars';

export default function CultivarDetail({ id }) {
  const { tr } = useLang();
  const [cultivar, setCultivar] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    fetch(`/api/cultivars/${encodeURIComponent(id)}`)
      .then(async (response) => {
        if (!response.ok) throw new Error(response.status === 404 ? 'not-found' : 'load-failed');
        return response.json();
      })
      .then((data) => {
        setCultivar(data);
        setStatus('ready');
      })
      .catch((error) => setStatus(error.message === 'not-found' ? 'not-found' : 'error'));
  }, [id]);

  if (status === 'loading') return <p className="text-sm text-slate-600">{tr({ en: 'Loading variety…', fi: 'Ladataan lajiketta…' })}</p>;
  if (status !== 'ready') {
    return (
      <div className="space-y-4">
        <p role="alert" className="text-sm text-red-700">{tr(status === 'not-found' ? { en: 'Variety not found.', fi: 'Lajiketta ei löytynyt.' } : { en: 'Could not load this variety. Check the Supabase connection and try again.', fi: 'Lajiketta ei voitu ladata. Tarkista Supabase-yhteys ja yritä uudelleen.' })}</p>
        <Link href="/cultivars" className="text-sm font-semibold text-emerald-800 underline">{tr({ en: 'Back to varieties', fi: 'Takaisin lajikkeisiin' })}</Link>
      </div>
    );
  }

  return (
    <article className="max-w-3xl rounded-2xl border border-emerald-200 bg-white/90 p-5 shadow-sm sm:p-7">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={getCultivarPhoto(cultivar)} alt={`${cultivar.name} strawberry`} className="mb-6 max-h-96 w-full rounded-xl object-cover" />
      <div className="mb-5 flex flex-wrap gap-2 text-sm">
        {cultivar.origin && <span className="rounded border border-emerald-200 bg-emerald-50 px-3 py-1">{tr({ en: 'Origin', fi: 'Alkuperä' })}: {cultivar.origin}</span>}
        {cultivar.season && <span className="rounded border border-emerald-200 bg-emerald-50 px-3 py-1">{tr(cultivar.season)}</span>}
        {cultivar.hardiness && <span className="rounded border border-emerald-200 bg-emerald-50 px-3 py-1">{cultivar.hardiness}</span>}
        {cultivar.rating != null && <span className="rounded border border-emerald-200 bg-emerald-50 px-3 py-1">{tr({ en: 'Rating', fi: 'Arvio' })}: {cultivar.rating}</span>}
      </div>
      {cultivar.description && <p className="mb-6 leading-relaxed text-slate-700">{tr(cultivar.description)}</p>}
      {cultivar.history && <section className="mb-6"><h2 className="mb-2 font-bold text-emerald-900">{tr({ en: 'Variety history', fi: 'Lajikkeen historia' })}</h2><p className="leading-relaxed text-slate-700">{tr(cultivar.history)}</p></section>}
      {cultivar.is_standard && <p className="mb-6 inline-flex items-center gap-2 font-semibold text-emerald-700"><CheckCircle2 size={17} />{tr({ en: 'Highlighted in this guide', fi: 'Esimerkkinä tässä oppaassa' })}</p>}
      <div><Link href="/cultivars" className="text-sm font-semibold text-emerald-800 underline underline-offset-2">{tr({ en: 'Back to varieties', fi: 'Takaisin lajikkeisiin' })}</Link></div>
    </article>
  );
}
