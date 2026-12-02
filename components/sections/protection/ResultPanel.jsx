'use client';

import { RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useLang } from '../../providers/LanguageProvider';

const T = {
  title: { fi: 'AI-tunnistus ja IPM-ohje', en: 'AI Identification & IPM Guidance' },
  analyzing: { fi: 'Kuvaa analysoidaan Geminillä...', en: 'Analyzing image with Gemini...' },
  empty: {
    fi: 'Ota kuva tai lataa kuva mansikasta saadaksesi alustavan AI-arvion.',
    en: 'Capture or upload a strawberry photo to get a preliminary AI assessment.',
  },
  pest: { fi: 'Tuholainen', en: 'Pest' },
  disease: { fi: 'Tauti', en: 'Disease' },
  estimate: { fi: 'Alustava AI-tunnistus', en: 'Preliminary AI identification' },
  symptoms: { fi: 'Oireet: ', en: 'Symptoms: ' },
  control: { fi: 'Yleinen ohje: ', en: 'General guidance: ' },
  reasoning: { fi: 'Kuvan perusteella: ', en: 'Visual reasoning: ' },
  unknown: { fi: 'Luotettavaa tunnistusta ei saatu', en: 'No reliable match found' },
  unknownHint: {
    fi: 'Kokeile tarkempaa kuvaa, jossa oireet tai hyönteinen näkyvät selvästi.',
    en: 'Try a clearer, closer photo showing the symptoms or insect.',
  },
  disclaimer: {
    fi: 'AI-arvio voi olla väärä eikä korvaa asiantuntijan diagnoosia. Varmista tunnistus ennen torjuntatoimia.',
    en: 'AI results can be wrong and are not an expert diagnosis. Confirm identification before taking control measures.',
  },
  guideTitle: { fi: 'IPM-käytännön opas', en: 'Practical IPM guide' },
  guideIntro: {
    fi: 'Käytä tunnistusta vasta ensimmäisenä vihjeenä. Tarkkaile kasvustoa säännöllisesti ja valitse toimet havaintojen, riskin ja tuotantotapasi mukaan.',
    en: 'Treat identification as a first clue. Scout the crop regularly and choose actions based on observations, risk, and your production system.',
  },
  allGrowersTitle: { fi: 'Kaikille viljelijöille', en: 'For all growers' },
  allGrowers: [
    { fi: 'Varmista oireet useammasta kasvista ja tarkista myös lehtien alapinnat, kukat, hedelmät ja kasvuston reunat.', en: 'Check several plants and inspect leaf undersides, flowers, fruit, and field edges.' },
    { fi: 'Kirjaa havainto, kasvupaikka, päivämäärä ja levinneisyys. Ota tarvittaessa tarkempi kuva ja kysy neuvoa asiantuntijalta.', en: 'Record the finding, location, date, and spread. Take a closer photo and ask an adviser when needed.' },
    { fi: 'Poista sairaat tai mätänevät kasvinosat ja marjat, pidä kasvusto ilmavana ja vältä lehtien turhaa kastelua.', en: 'Remove diseased or rotting plant parts and fruit, keep the canopy open, and avoid wetting foliage unnecessarily.' },
    { fi: 'Tarkkaile torjunnan jälkeen, tehosiko toimi. Älä käsittele varmuuden vuoksi, jos tuhoojaa ei ole varmistettu.', en: 'Check whether an action worked. Do not treat as a precaution when the pest or disease has not been confirmed.' },
  ],
  conventionalTitle: { fi: 'Tavanomainen tuotanto', en: 'Conventional production' },
  conventional: {
    fi: 'Aloita viljelyteknisistä ja biologisista keinoista. Jos kasvinsuojeluaine on perusteltu, tarkista ajantasainen hyväksyntä mansikalle, käyttöohje, varoaika, suojainvaatimukset ja pölyttäjärajoitukset. Noudata annosta ja käsittelyrajoituksia; älä sekoita valmisteita ilman ohjeistusta.',
    en: 'Start with cultural and biological controls. If a plant protection product is justified, check its current authorization for strawberries, label directions, pre-harvest interval, protective equipment, and pollinator restrictions. Follow rate and application limits; do not mix products unless the label allows it.',
  },
  organicTitle: { fi: 'Luomutuotanto', en: 'Organic production' },
  organic: {
    fi: 'Painota ennaltaehkäisyä: terveet taimet, viljelykierto, kestävä lajike, kasvuston hygienia ja seuranta. Käytä biologisia torjuntaeliöitä tai muita panoksia vain, kun ne sopivat tilanteeseen ja ovat luomusääntöjen sekä sertifioijan hyväksymiä. Luonnollinen alkuperä ei yksin tarkoita luomukelpoisuutta.',
    en: 'Emphasize prevention: healthy planting stock, rotation, resistant cultivars, crop hygiene, and monitoring. Use beneficial organisms or other inputs only when suitable for the situation and accepted under organic rules and by your certifier. Natural origin alone does not make an input eligible for organic production.',
  },
  errorTitle: { fi: 'Kuvaa ei voitu analysoida', en: 'Could not analyze the image' },
  errors: {
    missing_api_key: { fi: 'Palvelimelta puuttuu AI-palvelun API-avain. Lisää GEMINI_API_KEY tai OPENAI_API_KEY ja valitse tarvittaessa DIAGNOSIS_PROVIDER.', en: 'The server has no AI provider API key. Add GEMINI_API_KEY or OPENAI_API_KEY and set DIAGNOSIS_PROVIDER if needed.' },
    image_required: { fi: 'Valitse ensin kuva.', en: 'Choose an image first.' },
    unsupported_image: { fi: 'Käytä JPEG-, PNG- tai WebP-kuvaa.', en: 'Use a JPEG, PNG, or WebP image.' },
    invalid_image: { fi: 'Kuvatiedosto ei ole kelvollinen.', en: 'The image file is invalid.' },
    image_too_large: { fi: 'Kuvan enimmäiskoko on 4 Mt.', en: 'The maximum image size is 4 MB.' },
    camera_not_ready: { fi: 'Kamera ei ole vielä valmis. Yritä hetken kuluttua uudelleen.', en: 'The camera is not ready yet. Please try again in a moment.' },
    image_processing_failed: { fi: 'Kuvaa ei voitu käsitellä. Yritä uudelleen.', en: 'Could not process the image. Please try again.' },
    rate_limited: { fi: 'AI-palvelun käyttöraja täyttyi. Yritä myöhemmin uudelleen.', en: 'The AI provider usage limit was reached. Please try again later.' },
    gemini_configuration_error: { fi: 'Gemini API -asetuksissa on ongelma. Tarkista API-avain ja mallin käyttöoikeus.', en: 'There is a Gemini API configuration issue. Check the API key and model access.' },
    gemini_unavailable: { fi: 'Gemini-palveluun ei saatu yhteyttä. Tarkista yhteys ja yritä uudelleen.', en: 'Gemini could not be reached. Check your connection and try again.' },
    openai_configuration_error: { fi: 'OpenAI API -asetuksissa on ongelma. Tarkista API-avain ja mallin käyttöoikeus.', en: 'There is an OpenAI API configuration issue. Check the API key and model access.' },
    openai_unavailable: { fi: 'OpenAI-palveluun ei saatu yhteyttä. Tarkista yhteys ja yritä uudelleen.', en: 'OpenAI could not be reached. Check your connection and try again.' },
    invalid_model_response: { fi: 'Gemini palautti virheellisen vastauksen. Yritä uudelleen.', en: 'Gemini returned an invalid response. Please try again.' },
    invalid_request: { fi: 'Pyyntö ei kelpaa. Lataa kuva uudelleen.', en: 'The request was invalid. Please upload the image again.' },
    analysis_failed: { fi: 'Analysointi epäonnistui. Yritä uudelleen.', en: 'Analysis failed. Please try again.' },
  },
};

export default function ResultPanel({ d }) {
  const { tr } = useLang();
  const result = d.analysisResult;
  const error = d.analysisError ? T.errors[d.analysisError] ?? T.errors.analysis_failed : null;

  return (
    <section className="bg-white/90 rounded-2xl p-6 border border-emerald-200 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
        <ShieldCheck size={20} className="text-emerald-700" />
        {tr(T.title)}
      </h2>

      {d.isAnalyzing ? (
        <div className="py-20 text-center" role="status">
          <RefreshCw size={36} className="animate-spin text-emerald-600 mx-auto mb-3" />
          <p className="text-base font-semibold text-slate-700">{tr(T.analyzing)}</p>
        </div>
      ) : error ? (
        <div className="py-10 text-center" role="alert">
          <ShieldAlert size={40} className="mx-auto mb-2 text-rose-600" />
          <h3 className="font-bold text-rose-900">{tr(T.errorTitle)}</h3>
          <p className="text-sm text-rose-800 mt-1">{tr(error)}</p>
        </div>
      ) : result && !result.detected ? (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-5 text-center">
          <ShieldAlert size={36} className="mx-auto mb-2 text-amber-700" />
          <h3 className="font-bold text-amber-950">{tr(T.unknown)}</h3>
          <p className="text-sm text-slate-700 mt-2">{result.reasoning}</p>
          <p className="text-sm text-slate-600 mt-2">{tr(T.unknownHint)}</p>
          {result.isAi && <p className="text-xs text-slate-500 mt-2">{tr(T.estimate)}</p>}
        </div>
      ) : result ? (
        <div className="bg-emerald-50 border border-emerald-300 rounded-xl shadow-xs overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={result.detected.img} alt={tr(result.detected.name)} className="w-full h-44 object-cover" />
          <div className="p-5">
            <div className="flex justify-between items-start gap-3 mb-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                  {tr(result.detected.type === 'pest' ? T.pest : T.disease)}
                </span>
                <h3 className="font-bold text-lg text-emerald-900 leading-snug">{tr(result.detected.name)}</h3>
              </div>
              {result.isAi && <span className="bg-emerald-200 text-emerald-900 text-xs px-2.5 py-1 rounded-full font-semibold whitespace-nowrap">{tr(T.estimate)}</span>}
            </div>
            {result.reasoning && (
              <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                <strong className="text-slate-900">{tr(T.reasoning)}</strong>{result.reasoning}
              </p>
            )}
            <p className="text-sm text-slate-700 mb-3 leading-relaxed">
              <strong className="text-slate-900">{tr(T.symptoms)}</strong>
              {tr(result.detected.symptoms)}
            </p>
            <div className="border-t border-emerald-200 pt-3">
              <p className="text-sm text-emerald-950 leading-relaxed font-medium">
                <strong className="text-emerald-800">{tr(T.control)}</strong>
                {tr(result.detected.protection)}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-20 text-center text-slate-500">
          <ShieldAlert size={40} className="mx-auto mb-2 opacity-50 text-emerald-600" />
          <p className="text-base font-medium">{tr(T.empty)}</p>
        </div>
      )}

      <div className="mt-5 border-t border-emerald-100 pt-4 space-y-3">
        <div>
          <h3 className="font-bold text-emerald-900">{tr(T.guideTitle)}</h3>
          <p className="text-xs text-slate-600 mt-1">{tr(T.guideIntro)}</p>
        </div>
        <GuideList title={T.allGrowersTitle} items={T.allGrowers} tr={tr} />
        <GuideNote title={T.conventionalTitle} text={T.conventional} tr={tr} />
        <GuideNote title={T.organicTitle} text={T.organic} tr={tr} />
      </div>
      <p className="text-xs text-slate-500 mt-4">{tr(T.disclaimer)}</p>
    </section>
  );
}

function GuideList({ title, items, tr }) {
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
      <h4 className="text-sm font-semibold text-slate-900">{tr(title)}</h4>
      <ul className="list-disc list-inside text-xs text-slate-700 mt-1 space-y-1">
        {items.map((item) => <li key={item.en}>{tr(item)}</li>)}
      </ul>
    </div>
  );
}

function GuideNote({ title, text, tr }) {
  return (
    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
      <h4 className="text-sm font-semibold text-emerald-950">{tr(title)}</h4>
      <p className="text-xs text-slate-700 mt-1 leading-relaxed">{tr(text)}</p>
    </div>
  );
}
