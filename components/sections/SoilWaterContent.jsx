'use client';

import { useState } from 'react';
import { Droplets, Layers } from 'lucide-react';
import { useLang } from '../providers/LanguageProvider';
import { calculateDripWater } from '@/lib/water';

const T = {
  soilTitle: { fi: 'Maanparannus & ravitsemus', en: 'Soil Preparation & Nutrition' },
  tips: [
    {
      title: { fi: '1. pH & maalaji (pH 5.5 - 6.5)', en: '1. Soil type & pH (5.5 - 6.5)' },
      text: {
        fi: 'Mansikka viihtyy parhaiten multavassa ja hiesumaltaisessa maassa, jonka pH on 5.5 - 6.5. Kalkitse tarvittaessa magnesiumpitoisella dolomiittikalkilla syksyllÃƒÂ¤.',
        en: 'Strawberries prefer sandy loam to organic-rich soils with pH 5.5 - 6.5. Apply dolomitic limestone in autumn if soil is too acidic.',
      },
    },
    {
      title: { fi: '2. Kohopenkit & katemuovi', en: '2. Raised beds & mulch' },
      text: {
        fi: 'Rakenna 25-30 cm kohopenkit parantamaan juuriston ilmanvaihtoa ja vedenpoistoa. KÃƒÂ¤ytÃƒÂ¤ mustaa tai mustavalkoista muovikatetta rikkakasvien torjuntaan ja juuriston lÃƒÂ¤mmitykseen.',
        en: 'Construct 25-30cm raised beds for optimal root drainage. Use black or bi-color mulch film to suppress weeds and warm the root zone.',
      },
    },
  ],
  fertilizerTitle: { fi: 'LannoitusmÃ¤Ã¤rÃ¤t', en: 'Fertilizer rates' },
  fertilizerIntro: { fi: 'Perustamisvuoden suuntaa-antavat ravinnemÃ¤Ã¤rÃ¤t 10 000 taimelle ilman kastelulannoitusta. Varmista lohkokohtainen tarve viljavuusanalyysillÃ¤.', en: 'Indicative establishment-year nutrient rates per 10,000 plants without fertigation. Confirm field-specific needs with a soil test.' },
  fertilizerCommercial: { fi: 'Kaupallinen viljely: typpi (kg N / 10 000 tainta)', en: 'Commercial production: nitrogen (kg N / 10,000 plants)' },
  nitrogenTable: {
    headers: [{ fi: 'Maalaji', en: 'Soil' }, { fi: 'Tukeva kasvusto', en: 'Vigorous growth' }, { fi: 'Tasapainoinen', en: 'Balanced' }, { fi: 'Liian rehevÃ¤', en: 'Overly vigorous' }],
    rows: [
      [{ fi: 'Savi- ja hiesumaa', en: 'Clay and silt' }, '8', '6.7', '4.7'],
      [{ fi: 'Hiekka, hieta ja moreeni', en: 'Sand, fine sand and moraine' }, '6', '5', '3.5'],
      [{ fi: 'EloperÃ¤inen maa', en: 'Organic soil' }, '2', '1.7', '1.2'],
    ],
  },
  pkTable: {
    headers: [{ fi: 'Viljavuusluokka', en: 'Soil fertility class' }, { fi: 'Fosfori P', en: 'Phosphorus P' }, { fi: 'Kalium K', en: 'Potassium K' }],
    rows: [
      [{ fi: 'Huono', en: 'Poor' }, '10', '36.7'],
      [{ fi: 'Huononlainen', en: 'Fairly poor' }, '8.3', '31.7'],
      [{ fi: 'VÃ¤lttÃ¤vÃ¤', en: 'Fair' }, '6.7', '25'],
      [{ fi: 'TyydyttÃ¤vÃ¤', en: 'Satisfactory' }, '5', '16.7'],
      [{ fi: 'HyvÃ¤', en: 'Good' }, '2.5', '10'],
      [{ fi: 'Korkea', en: 'High' }, '1.7', '5'],
    ],
  },
  nutrientNote: { fi: 'Luvut ovat ravinnemÃ¤Ã¤riÃ¤, eivÃ¤t lannoitevalmisteen kiloja. MÃ¤Ã¤rÃ¤t ovat suuntaa-antavia. HyvÃ¤ssÃ¤ tai korkeassa P-luokassa fosforia ei yleensÃ¤ tarvita.', en: 'These are nutrient amounts, not kilograms of fertilizer product. Rates are indicative. Phosphorus is generally unnecessary when soil P status is good or high.' },
  fertilizerOrganic: { fi: 'Luomutila', en: 'Organic production' },
  fertilizerOrganicText: { fi: 'KÃ¤ytÃ¤ ensisijaisesti viljelykiertoa, viherlannoitusta ja sallittuja eloperÃ¤isiÃ¤ lannoitteita. Laske levitysmÃ¤Ã¤rÃ¤ tuotteen ravinneanalyysistÃ¤ ja maanÃ¤ytteestÃ¤. Tarkista valmisteen soveltuvuus Ruokaviraston ohjeesta.', en: 'Rely first on crop rotation, green manures and permitted organic fertilizers. Calculate application from the product nutrient analysis and a soil test. Check product eligibility against Finnish Food Authority guidance.' },
  organicCalcTitle: { fi: 'TuotemÃ¤Ã¤rÃ¤n laskenta', en: 'Calculating product amount' },
  organicCalc: { fi: 'Tuotetta kg/ha = tavoiteltu ravinnemÃ¤Ã¤rÃ¤ kg/ha Ã· ravinnepitoisuus (%) Ã— 100. Huomioi kÃ¤yttÃ¶kelpoinen ravinne ja kaikki lannoitelÃ¤hteet.', en: 'Product kg/ha = target nutrient kg/ha Ã· nutrient content (%) Ã— 100. Account for plant-available nutrients and all nutrient sources.' },
  organicCalcTable: { headers: [{ fi: 'Tavoite N (kg/ha)', en: 'Target N (kg/ha)' }, { fi: 'Tuotteen N-pitoisuus', en: 'Product N content' }, { fi: 'Tuotetta (kg/ha)', en: 'Product (kg/ha)' }], rows: [['60', '8%', '750']] },
  legalTitle: { fi: 'Ruokaviraston vuosittaiset enimmÃ¤israjat', en: 'Finnish Food Authority annual legal ceilings' },
  legalTable: {
    headers: [{ fi: 'Rajoitus', en: 'Limit' }, { fi: 'MÃ¤Ã¤rÃ¤', en: 'Amount' }],
    rows: [
      [{ fi: 'Liukoinen N, kivennÃ¤ismaa', en: 'Soluble N, mineral soil' }, '140 kg/ha'],
      [{ fi: 'Liukoinen N, eloperÃ¤inen maa', en: 'Soluble N, organic soil' }, '100 kg/ha'],
      [{ fi: 'Kokonaistyppi elÃ¤inperÃ¤isestÃ¤ lannasta', en: 'Total N from livestock manure' }, '170 kg/ha'],
    ],
  },
  legalNote: { fi: 'Vuoden 2026 rajat ovat enimmÃ¤ismÃ¤Ã¤riÃ¤, eivÃ¤t lannoitustavoitteita.', en: 'These 2026 limits are ceilings, not fertilizer targets.' },
  fertilizerSources: { fi: 'LÃ¤hteet: ', en: 'Sources: ' },  waterTitle: { fi: 'Kastelulaskuri tihkukasteluun', en: 'Drip irrigation calculator' },
  calcMode: { fi: 'Laskentatapa:', en: 'Calculation method:' },
  modes: { area: { fi: 'Pinta-alan mukaan', en: 'By planted area' }, plants: { fi: 'Taimimaaran mukaan', en: 'By plant count' } },
  fieldArea: { fi: 'Kasteltava pinta-ala (m2):', en: 'Irrigated area (m2):' },
  plantDensity: { fi: 'Taimia neliometrilla:', en: 'Plants per square meter:' },
  plants: { fi: 'Taimimaara:', en: 'Number of plants:' },
  soilType: { fi: 'Maalaji:', en: 'Soil type:' },
  soilTypes: { coarse: { fi: 'Hiekkamaa', en: 'Sandy soil' }, fine_or_organic: { fi: 'Savi- tai multamaa', en: 'Clay or humus soil' } },
  stage: { fi: 'Kasvuvaihe:', en: 'Growth stage:' },
  stages: { establishment: { fi: 'Istutusvuosi / juurtuminen', en: 'Establishment year / rooting' }, bearing: { fi: 'Satoikainen kasvusto', en: 'Established, fruit-bearing crop' } },
  result: { fi: 'Arvioitu tihkukasteluveden maara viikossa:', en: 'Estimated drip irrigation water per week:' },
  unit: { fi: 'litraa / viikko', en: 'liters / week' },
  soilNote: { fi: 'Maalaji ei muuta kasvin arvioitua viikkotarvetta tassa laskurissa, mutta vaikuttaa kastelun ajoitukseen. Hiekkamaalla kastele pienemmin ja useammin; savi- ja multamaalla seuraa kosteutta ja valta vettymista. Sade vahentaa kastelutarvetta. Arvio ei korvaa pellon kosteuden seurantaa.', en: 'Soil type does not change the estimated weekly crop demand in this calculator, but it affects irrigation timing. Sandy soil usually needs smaller, more frequent applications; monitor moisture carefully on clay and humus soils to avoid waterlogging. Rain reduces irrigation needs. This estimate does not replace field moisture monitoring.' },
  waterSources: { fi: 'Lahteet: ', en: 'Sources: ' },
};

// The calculation itself lives in lib/water.js (so it can be unit-tested).
export default function SoilWaterContent() {
  const { tr, lang } = useLang();
  const [calcMode, setCalcMode] = useState('area');
  const [fieldArea, setFieldArea] = useState(1000);
  const [plantDensity, setPlantDensity] = useState(4);
  const [plantCount, setPlantCount] = useState(4000);
  const [soilType, setSoilType] = useState('coarse');
  const [stage, setStage] = useState('bearing');
  const plants = calcMode === 'area' ? fieldArea * plantDensity : plantCount;
  const liters = calculateDripWater(plants, stage);
  const field =
    'w-full bg-emerald-50 border border-emerald-300 rounded-xl p-3 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600';

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section className="bg-white/90 rounded-2xl p-6 border border-emerald-200 shadow-sm">
        <h2 className="text-xl font-bold text-emerald-900 mb-2 flex items-center gap-2">
          <Layers size={22} className="text-emerald-700" />
          {tr(T.soilTitle)}
        </h2>
        <div className="space-y-4 text-sm text-slate-700 leading-relaxed mt-4">
          {T.tips.map((tip, i) => (
            <div key={i} className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200">
              <h3 className="font-bold text-slate-900 mb-1 text-base">{tr(tip.title)}</h3>
              <p className="text-slate-600">{tr(tip.text)}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-3 text-sm text-slate-700 leading-relaxed">
          <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200">
            <h3 className="font-bold text-slate-900 mb-1 text-base">{tr(T.fertilizerTitle)}</h3>
            <p>{tr(T.fertilizerIntro)}</p>
            <p className="font-semibold mt-3">{tr(T.fertilizerCommercial)}</p>
            <div className="overflow-x-auto mt-2"><table className="w-full min-w-[520px] text-left border-collapse"><thead><tr>{T.nitrogenTable.headers.map((h, i) => <th key={i} className="border border-emerald-200 bg-emerald-100 p-2">{tr(h)}</th>)}</tr></thead><tbody>{T.nitrogenTable.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className="border border-emerald-200 p-2">{typeof cell === 'object' ? tr(cell) : cell}</td>)}</tr>)}</tbody></table></div>
            <p className="font-semibold mt-3">{tr({ fi: 'Fosfori- ja kaliumtarve (kg / 10 000 tainta)', en: 'Phosphorus and potassium rates (kg / 10,000 plants)' })}</p>
            <div className="overflow-x-auto mt-2"><table className="w-full min-w-[360px] text-left border-collapse"><thead><tr>{T.pkTable.headers.map((h, i) => <th key={i} className="border border-emerald-200 bg-emerald-100 p-2">{tr(h)}</th>)}</tr></thead><tbody>{T.pkTable.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className="border border-emerald-200 p-2">{typeof cell === 'object' ? tr(cell) : cell}</td>)}</tr>)}</tbody></table></div>
            <p className="mt-2">{tr(T.nutrientNote)}</p>
            <p className="font-semibold mt-3">{tr(T.fertilizerOrganic)}</p>
            <p>{tr(T.fertilizerOrganicText)}</p>
            <p className="font-semibold mt-3">{tr(T.organicCalcTitle)}</p>
            <p>{tr(T.organicCalc)}</p>
            <div className="overflow-x-auto mt-2"><table className="w-full min-w-[420px] text-left border-collapse"><thead><tr>{T.organicCalcTable.headers.map((h, i) => <th key={i} className="border border-emerald-200 bg-emerald-100 p-2">{tr(h)}</th>)}</tr></thead><tbody>{T.organicCalcTable.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className="border border-emerald-200 p-2">{cell}</td>)}</tr>)}</tbody></table></div>
            <p className="font-semibold mt-3">{tr(T.legalTitle)}</p>
            <div className="overflow-x-auto mt-2"><table className="w-full min-w-[360px] text-left border-collapse"><thead><tr>{T.legalTable.headers.map((h, i) => <th key={i} className="border border-emerald-200 bg-emerald-100 p-2">{tr(h)}</th>)}</tr></thead><tbody>{T.legalTable.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className="border border-emerald-200 p-2">{typeof cell === 'object' ? tr(cell) : cell}</td>)}</tr>)}</tbody></table></div>
            <p className="mt-2">{tr(T.legalNote)}</p>
            <p className="mt-3 text-xs text-slate-600">
              {tr(T.fertilizerSources)}
              <a className="underline" href="https://www.proagria.fi/uploads/opas_aloitteleville_marjanviljelijoille_2019.pdf" target="_blank" rel="noreferrer">ProAgria, Opas aloittaville marjanviljelijÃƒÂ¶ille (PDF)</a>
              {' Ã‚Â· '}
              <a className="underline" href="https://www.ruokavirasto.fi/tuet/maatalous/perusehdot/ehdollisuus/ehdollisuuden-opas/ehdollisuuden-opas-2026/" target="_blank" rel="noreferrer">Ruokavirasto, Ehdollisuuden opas 2026</a>
              {' Ã‚Â· '}
              <a className="underline" href="https://www.ruokavirasto.fi/teemat/luomu/luomumaatilat/luomukasvit/Luomun-tuotantopanokset/luomulannoitteet/" target="_blank" rel="noreferrer">Ruokavirasto, luomulannoitteet</a>.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white/90 rounded-2xl p-6 border border-emerald-200 shadow-sm">
        <h2 className="text-xl font-bold text-emerald-900 mb-2 flex items-center gap-2">
          <Droplets size={22} className="text-emerald-700" />
          {tr(T.waterTitle)}
        </h2>

        <div className="space-y-4 my-6">
          <div>
            <label htmlFor="calcMode" className="text-sm font-semibold text-slate-700 block mb-1">{tr(T.calcMode)}</label>
            <select id="calcMode" value={calcMode} onChange={(e) => setCalcMode(e.target.value)} className={field}>
              {Object.entries(T.modes).map(([value, label]) => <option key={value} value={value}>{tr(label)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="soil" className="text-sm font-semibold text-slate-700 block mb-1">{tr(T.soilType)}</label>
            <select id="soil" value={soilType} onChange={(e) => setSoilType(e.target.value)} className={field}>
              {Object.entries(T.soilTypes).map(([value, label]) => (
                <option key={value} value={value}>{tr(label)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="stage" className="text-sm font-semibold text-slate-700 block mb-1">{tr(T.stage)}</label>
            <select id="stage" value={stage} onChange={(e) => setStage(e.target.value)} className={field}>
              {Object.entries(T.stages).map(([value, label]) => <option key={value} value={value}>{tr(label)}</option>)}
            </select>
          </div>
          {calcMode === 'area' ? (
            <>
              <div>
                <label htmlFor="area" className="text-sm font-semibold text-slate-700 block mb-1">{tr(T.fieldArea)}</label>
                <input id="area" type="number" min="1" value={fieldArea} onChange={(e) => setFieldArea(Math.max(1, Number(e.target.value) || 1))} className={field} />
              </div>
              <div>
                <label htmlFor="density" className="text-sm font-semibold text-slate-700 block mb-1">{tr(T.plantDensity)}</label>
                <input id="density" type="number" min="0.1" step="0.1" value={plantDensity} onChange={(e) => setPlantDensity(Math.max(0.1, Number(e.target.value) || 0.1))} className={field} />
              </div>
            </>
          ) : (
            <div>
              <label htmlFor="plants" className="text-sm font-semibold text-slate-700 block mb-1">{tr(T.plants)}</label>
              <input id="plants" type="number" min="1" value={plantCount} onChange={(e) => setPlantCount(Math.max(1, Number(e.target.value) || 1))} className={field} />
            </div>
          )}
        </div>

        <div className="bg-emerald-100/80 border border-emerald-300 p-5 rounded-xl text-center">
          <span className="text-sm text-slate-600 block mb-1 font-medium">{tr(T.result)}</span>
          <span className="text-3xl font-extrabold text-emerald-800 font-mono">
            {new Intl.NumberFormat(lang === 'fi' ? 'fi-FI' : 'en-US').format(liters)} {tr(T.unit)}
          </span>
        </div>
        <p className="mt-4 text-sm text-slate-600 leading-relaxed">{tr(T.soilNote)}</p>
        <p className="mt-3 text-xs text-slate-600">{tr(T.waterSources)}<a className="underline" href="https://jukuri.luke.fi/items/4e152e97-7204-490a-b6e9-b7cd593b0fe2/full" target="_blank" rel="noreferrer">Luke/MTT, adjusted strawberry irrigation study</a>{' | '}<a className="underline" href="https://www.luke.fi/fi/ajankohtaista/teemat-ja-kampanjat/poikkeuksellisten-saiden-vaikutus-luonnonvaroihin/puutarhakasvit-ja-poikkeukselliset-saat" target="_blank" rel="noreferrer">Luke, irrigation guidance for horticultural crops</a>.</p>
      </section>
    </div>
  );
}
