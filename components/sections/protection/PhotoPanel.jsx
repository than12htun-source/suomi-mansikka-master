'use client';

import { Bug, Camera, ExternalLink, Upload } from 'lucide-react';
import { useLang } from '../../providers/LanguageProvider';
import { PATHOGENS_DB } from '@/lib/data';

const T = {
  title: { fi: 'Tautien ja tuholaisten tunnistus', en: 'Pests & Diseases Identifier' },
  text: {
    fi: 'Ota tai lataa kuva mansikan taudista tai tuholaisesta Gemini-tunnistusta varten. Voit myös valita alta esimerkin.',
    en: 'Capture or upload a photo for Gemini to assess, or select a pest or disease example below.',
  },
  capture: { fi: 'Ota kuva', en: 'Capture' },
  cancel: { fi: 'Peruuta', en: 'Cancel' },
  noPhoto: { fi: 'Ei kuvaa valittuna', en: 'No photo selected' },
  camera: { fi: 'Kamera', en: 'Use Camera' },
  upload: { fi: 'Lataa kuva', en: 'Upload File' },
  select: { fi: 'Valitse tauti / tuholainen:', en: 'Select pest or disease:' },
  close: { fi: 'Sulje kuva', en: 'Close photo' },
  fileLimit: { fi: 'JPEG, PNG tai WebP • enintään 4 Mt', en: 'JPEG, PNG, or WebP • up to 4 MB' },
  managementTitle: { fi: 'Torjunta ja hoito kaikille viljelijöille', en: 'Control and management for all growers' },
  managementNote: {
    fi: 'Varmista tunnistus kasvustosta ja seuraa, miten tilanne kehittyy. Valitse torjuntatoimet havaintojen ja paikallisten ohjeiden mukaan.',
    en: 'Confirm the identification in the crop and monitor how the situation develops. Choose control measures based on observations and local guidance.',
  },
  chemicalTitle: { fi: 'Kemiallinen kasvinsuojelu', en: 'Chemical plant protection' },
  chemicalText: {
    fi: 'Käytä valmistetta vain, kun tuhooja tai tauti on varmistettu ja torjunta on tarpeen. Tarkista Tukesin rekisteristä, että valmiste on tällä hetkellä hyväksytty mansikalle ja juuri kyseiseen käyttökohteeseen. Noudata aina etiketin annostusta ja rajoituksia, varoaikaa, suojaimia, käsittelykertojen enimmäismäärää sekä resistenssinhallintaohjetta. Älä päättele sopivaa valmistetta tai annosta AI-tunnistuksesta.',
    en: 'Use a product only after confirming the pest or disease and deciding treatment is needed. Check the Tukes register to confirm the product is currently authorized for strawberries and the specific target. Follow the label for rate and restrictions, pre-harvest interval, protective equipment, maximum applications, and resistance management. Do not use an AI identification to choose a product or dose.',
  },
  insectTitle: { fi: 'Hyönteistuholaiset ja hyönteismyrkyt', en: 'Insect pests and insecticides' },
  insectText: {
    fi: 'Tunnista tuholainen ja arvioi sen määrä ennen käsittelyä; tarkkaile myös hyötyeliöitä ja pölyttäjiä. Jos hyönteismyrkkyä tarvitaan, valitse vain mansikalle ja tunnistetulle tuholaiselle rekisteröity valmiste. Tarkista erityisesti kukinnan, pölyttäjien, käsittelyajankohdan ja varoajan rajoitukset. Käytä mahdollisimman kohdennettua menetelmää etiketin mukaan.',
    en: 'Identify the insect and assess its level before treatment; also check for beneficial organisms and pollinators. If an insecticide is needed, choose only a product registered for strawberries and the identified pest. Check restrictions on flowering, pollinators, application timing, and pre-harvest interval. Use the most targeted method allowed by the label.',
  },
  diseaseTitle: { fi: 'Kasvitaudit ja taudinaiheuttajat', en: 'Plant diseases and pathogens' },
  diseaseText: {
    fi: 'Varmista, että oireet johtuvat taudinaiheuttajasta eivätkä esimerkiksi ravinnepuutoksesta, pakkasesta tai kastelusta. Poista sairastuneet kasvinosat, ehkäise leviämistä hygienialla ja paranna kasvuston tuuletusta. Fungisidi tehoaa vain sille hyväksyttyyn kohteeseen; se ei korjaa kaikkia oireita eikä tehoa hyönteisiin. Tarkista rekisteristä mansikalle ja kyseiselle taudille hyväksytty käyttökohde sekä resistenssinhallintaohje.',
    en: 'Confirm that symptoms are caused by a pathogen rather than, for example, nutrient stress, frost, or irrigation. Remove diseased plant material, reduce spread with hygiene, and improve airflow. A fungicide only works for an authorized target; it does not fix every symptom or control insects. Check the register for an approved strawberry use against that disease and follow resistance guidance.',
  },
  register: { fi: 'Tukesin kasvinsuojeluainerekisteri', en: 'Tukes plant protection product register' },
};

export default function PhotoPanel({ d }) {
  const { tr } = useLang();
  const selectedPathogen = d.analysisResult && !d.analysisResult.isAi ? d.analysisResult.detected : null;

  return (
    <section className="bg-white/90 rounded-2xl p-6 border border-emerald-200 shadow-sm">
      <h2 className="text-xl font-bold text-emerald-900 mb-2 flex items-center gap-2">
        <Camera size={22} className="text-emerald-700" />
        {tr(T.title)}
      </h2>
      <p className="text-sm text-slate-600 mb-4">{tr(T.text)}</p>

      {d.isCameraActive ? (
        <div className="relative rounded-xl overflow-hidden border border-emerald-300 mb-4 bg-black">
          <video ref={d.videoRef} autoPlay playsInline muted className="w-full h-64 object-cover" />
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3">
            <button onClick={d.captureCamera} className="bg-emerald-700 text-white px-5 py-2 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg hover:bg-emerald-800">
              <Camera size={18} /> {tr(T.capture)}
            </button>
            <button onClick={d.stopCamera} className="bg-rose-600 text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-rose-700">
              {tr(T.cancel)}
            </button>
          </div>
        </div>
      ) : d.selectedImage ? (
        <div className="relative rounded-xl overflow-hidden border border-emerald-300 mb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={d.selectedImage} alt="" className="w-full h-64 object-cover" />
          <button
            onClick={d.clearImage}
            className="absolute top-2 right-2 bg-slate-900/80 w-9 h-9 rounded-full text-white font-bold"
            aria-label={tr(T.close)}
          >
            ✕
          </button>
        </div>
      ) : (
        <div className="border-2 border-dashed border-emerald-300 rounded-xl h-64 flex flex-col justify-center items-center p-6 text-center bg-emerald-50/50 mb-4">
          <Bug size={48} className="text-emerald-600 mb-2" />
          <p className="text-sm font-semibold text-slate-700">{tr(T.noPhoto)}</p>
          <div className="flex gap-3 mt-4">
            <button onClick={d.startCamera} className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm">
              <Camera size={18} /> {tr(T.camera)}
            </button>
            <label className="bg-emerald-100 hover:bg-emerald-200 text-emerald-900 px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer flex items-center gap-2 border border-emerald-300 shadow-sm">
              <Upload size={18} /> {tr(T.upload)}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={d.handleFileUpload} className="hidden" />
            </label>
          </div>
          <p className="text-xs text-slate-500 mt-3">{tr(T.fileLimit)}</p>
        </div>
      )}

      <div className="mt-4">
        <span className="text-xs font-bold text-emerald-900 block mb-2 uppercase tracking-wide">{tr(T.select)}</span>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          {PATHOGENS_DB.map((p) => (
            <button
              key={p.id}
              onClick={() => d.pickPathogen(p)}
              className="relative rounded-xl overflow-hidden border border-emerald-300 hover:border-emerald-600 transition h-20 group shadow-xs"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.img} alt={tr(p.name)} className="w-full h-full object-cover group-hover:scale-110 transition duration-300" />
              <div className="absolute inset-x-0 bottom-0 bg-slate-900/70 p-1 text-[10px] text-white font-bold leading-tight truncate">
                {tr(p.name).split(' (')[0]}
              </div>
            </button>
          ))}
        </div>
      </div>

      {selectedPathogen && (
        <aside className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 p-4" aria-live="polite">
          <h3 className="text-sm font-bold text-emerald-950">{tr(T.managementTitle)}</h3>
          <p className="mt-1 text-sm font-semibold text-emerald-900">{tr(selectedPathogen.name)}</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{tr(selectedPathogen.protection)}</p>
          <p className="mt-3 border-t border-emerald-200 pt-2 text-xs leading-relaxed text-slate-600">{tr(T.managementNote)}</p>
          <div className="mt-4 space-y-3 border-t border-emerald-200 pt-3">
            <div>
              <h4 className="text-sm font-bold text-emerald-950">{tr(selectedPathogen.type === 'pest' ? T.insectTitle : T.diseaseTitle)}</h4>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">{tr(selectedPathogen.type === 'pest' ? T.insectText : T.diseaseText)}</p>
            </div>
            <div>
              <h4 className="text-sm font-bold text-emerald-950">{tr(T.chemicalTitle)}</h4>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">{tr(T.chemicalText)}</p>
              <a href="https://tukes.fi/fi/kasvinsuojeluainerekisteri" target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 underline underline-offset-2">
                {tr(T.register)} <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </aside>
      )}
    </section>
  );
}
