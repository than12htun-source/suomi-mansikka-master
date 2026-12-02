// 20 Strawberry Varieties for Finnish Climate
export const CULTIVARS = [
  { id: 'lumotar', name: 'Lumotar', origin: 'FI (LUKE)', season: { en: 'Mid-Season', fi: 'Keskikautinen' }, hardiness: '-40°C', rating: 5.0, desc: { en: 'Bred specifically by LUKE for extreme northern conditions. Exceptional winter survival and sweet aroma.', fi: 'Luken kehittämä huippulajike pohjoisiin oloihin. Erinomainen talvenkesto ja makea maku.' }, standard: true },
  { id: 'maiju', name: 'Maiju', origin: 'FI (LUKE 2024)', season: { en: 'Early-Mid', fi: 'Varhainen / Keskikautinen' }, hardiness: '-38°C', rating: 4.9, desc: { en: 'Superior powdery mildew resistance and northern adaptation.', fi: 'Erinomainen härmänkesto ja soveltuvuus pohjoisiin oloihin.' }, standard: true },
  { id: 'marketta', name: 'Marketta', origin: 'FI (LUKE)', season: { en: 'Mid-Season', fi: 'Keskikautinen' }, hardiness: '-36°C', rating: 4.8, desc: { en: 'Rich aroma, traditional Finnish taste profile adapted to local soils.', fi: 'Perinteinen suomalainen aromikas maku ja hyvä sopeutuvuus.' }, standard: true },
  { id: 'polka', name: 'Polka', origin: 'NL', season: { en: 'Main Season', fi: 'Pääsatokauden lajike' }, hardiness: '-35°C', rating: 4.8, desc: { en: 'The bedrock of Finnish strawberry farming. High yield and famous deep red flesh.', fi: 'Suomen viljellyin valtalajike. Erinomainen maku ja satoisuus.' }, standard: true },
  { id: 'rumba', name: 'Rumba', origin: 'NL', season: { en: 'Early', fi: 'Varhainen' }, hardiness: '-28°C', rating: 4.5, desc: { en: 'Glossy rain-tolerant early berry with strong root system.', fi: 'Kiiltävä, sadetta kestävä varhaislajike.' }, standard: false },
  { id: 'sonata', name: 'Sonata', origin: 'NL', season: { en: 'Mid-season', fi: 'Keskikautinen' }, hardiness: '-30°C', rating: 4.6, desc: { en: 'Uniform conical shape, highly productive, handles cold spring nights well.', fi: 'Säännöllisen kartiomainen ja satoisa.' }, standard: false },
  { id: 'korona', name: 'Korona', origin: 'NL', season: { en: 'Mid-Season', fi: 'Keskikautinen' }, hardiness: '-32°C', rating: 4.3, desc: { en: 'Soft sweet berry, excellent choice for direct farm gate sales.', fi: 'Pehmeä ja makea, suosittu suoramyynnissä.' }, standard: false },
  { id: 'allegro', name: 'Allegro', origin: 'NL', season: { en: 'Very Early', fi: 'Erittäin varhainen' }, hardiness: '-28°C', rating: 4.5, desc: { en: 'Early tunnel variety, good Phytophthora resistance.', fi: 'Varhainen tunneli- ja avomaan lajike.' }, standard: false },
  { id: 'honeoye', name: 'Honeoye', origin: 'USA', season: { en: 'Early', fi: 'Varhainen' }, hardiness: '-30°C', rating: 4.1, desc: { en: 'Firm berry for processing, requires light soil for best sugar levels.', fi: 'Kiinteä marja teollisuuteen ja tuoremyyntiin.' }, standard: false },
  { id: 'florence', name: 'Florence', origin: 'UK', season: { en: 'Late', fi: 'Myöhäinen' }, hardiness: '-27°C', rating: 4.2, desc: { en: 'Late season variety with good disease tolerance.', fi: 'Myöhäinen satoisa lajike.' }, standard: false },
  { id: 'bounty', name: 'Bounty', origin: 'CA', season: { en: 'Late', fi: 'Myöhäinen' }, hardiness: '-38°C', rating: 4.3, desc: { en: 'Old Canadian hardy variety, excellent performance in Northern Finland.', fi: 'Kestävä kanadalainen lajike, sopii pohjoiseen.' }, standard: false },
  { id: 'senga_sengana', name: 'Senga Sengana', origin: 'DE', season: { en: 'Mid-Late', fi: 'Keskimyöhäinen' }, hardiness: '-38°C', rating: 4.6, desc: { en: 'Classic jam strawberry, extremely hardy across all Finnish regions.', fi: 'Perinteinen hillo- ja pakastusmarja, erittäin kestävä.' }, standard: true },
  { id: 'viktorija', name: 'Viktorija', origin: 'EE', season: { en: 'Mid-Season', fi: 'Keskikautinen' }, hardiness: '-35°C', rating: 4.1, desc: { en: 'Baltic hardy selection, good winter survival.', fi: 'Baltialainen kestävä valinta.' }, standard: false },
  { id: 'frida', name: 'Frida', origin: 'NO', season: { en: 'Mid-Season', fi: 'Keskikautinen' }, hardiness: '-39°C', rating: 4.7, desc: { en: 'Norwegian Nordic breeding selection, built for sub-zero resilience.', fi: 'Norjalainen pohjoismainen jaloste ankarille talville.' }, standard: true },
];

// Representative strawberry fruit photograph. The available image is not
// authenticated as a specimen of any named cultivar.
export const CULTIVAR_PHOTO = 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=85';

// Prefer local cultivar-specific photos over remote/default photos. The keys
// use cultivar IDs; values are filenames present in public/cultivars.
export const CULTIVAR_PHOTOS = {
  lumotar: '/cultivars/Lumota.jpg',
  maiju: '/cultivars/Maiju.jpg',
  marketta: '/cultivars/Marketta.jpg',
  polka: '/cultivars/Polka.jpg',
  rumba: '/cultivars/rumba.jpeg',
  sonata: '/cultivars/Sotana.jpg',
  korona: '/cultivars/Korona.jpg',
  allegro: '/cultivars/Allegro.jpg',
  honeoye: '/cultivars/Honeoye.jpg',
  florence: '/cultivars/Florence.jpg',
  bounty: '/cultivars/Bounty.jpg',
  senga_sengana: '/cultivars/Senga Sengana.jpg',
  viktorija: '/cultivars/Viktorija.jpg',
  frida: '/cultivars/Frida.jpg',
};

export function getCultivarPhoto(cultivar) {
  return CULTIVAR_PHOTOS[cultivar.id] || cultivar.image_url || CULTIVAR_PHOTO;
}

// History focuses on documented release/breeding context; for cultivars where
// reliable dates were not available, it describes their established context.
export const CULTIVAR_HISTORY = {
  lumotar: { en: 'A Finnish-bred cultivar from Luke’s long-running strawberry programme. Finnish breeding combines traditional crossing and clonal selection, followed by field and greenhouse trials for fruit quality, disease resistance and adaptation to local conditions.', fi: 'Suomalainen Luke-lajike pitkästä mansikanjalostusohjelmasta. Jalostuksessa yhdistetään risteytyksiä ja kloonivalintaa, minkä jälkeen ehdokkaita testataan kentällä ja kasvihuoneessa laadun, tautikestävyyden ja paikallisiin oloihin sopeutumisen arvioimiseksi.' },
  maiju: { en: 'Released by Luke in 2024, alongside Marketta. It is part of Finland’s current effort to provide locally bred plants adapted to northern growing conditions; the breeding process includes grower trials before release.', fi: 'Luke julkaisi Maijun vuonna 2024 Marketan rinnalla. Lajike kuuluu nykyiseen työhön, jolla kehitetään pohjoisiin oloihin sopeutuneita kotimaisia taimia; jalosteita testataan myös viljelijöillä ennen julkaisua.' },
  marketta: { en: 'Released by Luke in 2024 with Maiju. Its launch reflects the continued Finnish strawberry-breeding programme, which evaluates promising selections with growers and checks distinctness, uniformity and stability before registration.', fi: 'Luke julkaisi Marketan vuonna 2024 Maijun kanssa. Julkaisu jatkaa suomalaista mansikanjalostusta, jossa lupaavia valintoja arvioidaan viljelijöiden kanssa ja lajikkeen erottuvuus, yhdenmukaisuus ja pysyvyys tarkistetaan ennen rekisteröintiä.' },
  polka: { en: 'A Dutch cultivar released in 1988 from the cross Induka × Sivetta. It became widely used in northern and eastern European production and is often described as a benchmark processing and fresh-market variety.', fi: 'Hollantilainen lajike vuodelta 1988; risteytys Induka × Sivetta. Se yleistyi Pohjois- ja Itä-Euroopan viljelyssä ja tunnetaan sekä jalostuksen että tuoremyynnin vertailulajikkeena.' },
  rumba: { en: 'A Dutch early-season cultivar introduced in the 2010s through the Fresh Forward breeding programme. It was developed for commercial production and is now grown alongside other modern Dutch selections.', fi: 'Hollantilainen varhaislajike, joka esiteltiin 2010-luvulla Fresh Forwardin jalostusohjelmasta. Se kehitettiin kaupalliseen viljelyyn ja sitä viljellään muiden uudempien hollantilaisten lajikkeiden rinnalla.' },
  sonata: { en: 'Bred in the Netherlands from Elsanta × Polka, with the original cross made in 1990. It became a major commercial cultivar in Europe after selection and evaluation for uniform fruit and reliable production.', fi: 'Hollannissa jalostettu risteytyksestä Elsanta × Polka; alkuperäinen risteytys tehtiin vuonna 1990. Valinnan ja viljelykokeiden jälkeen siitä tuli merkittävä kaupallinen lajike Euroopassa.' },
  korona: { en: 'A Dutch cultivar released in 1978. It became a familiar mid-season variety in northwestern Europe and is especially associated with a soft, aromatic berry for local fresh sales.', fi: 'Hollantilainen lajike vuodelta 1978. Siitä tuli tuttu keskikauden lajike Luoteis-Euroopassa, ja se tunnetaan erityisesti pehmeästä ja aromaattisesta lähimyyntimarjasta.' },
  allegro: { en: 'A relatively recent Dutch early cultivar from the Fresh Forward programme. Its commercial role is to open the harvest season before the main-season varieties.', fi: 'Verrattain uusi hollantilainen varhaislajike Fresh Forwardin ohjelmasta. Sen kaupallinen tehtävä on aloittaa satokausi ennen pääsatokauden lajikkeita.' },
  honeoye: { en: 'Released in 1979 by Cornell University’s New York State Agricultural Experiment Station, from Vibrant × Holiday. This early-midseason American cultivar spread widely because it is productive and suited to both fresh use and processing.', fi: 'Cornellin yliopiston New Yorkin koeasema julkaisi lajikkeen vuonna 1979 risteytyksestä Vibrant × Holiday. Varhaiskeskikautinen lajike levisi laajalle satoisuutensa ja tuore- sekä jalostuskäyttöön sopivuutensa ansiosta.' },
  florence: { en: 'A British-bred late-season cultivar released in the 1990s. It was developed to extend the UK harvest and gained attention for combining late timing with useful disease tolerance.', fi: 'Brittiläinen 1990-luvulla julkaistu myöhäinen lajike. Se kehitettiin pidentämään Ison-Britannian satokautta, ja huomiota sai myöhäisen kypsymisen ja käyttökelpoisen tautikestävyyden yhdistelmä.' },
  bounty: { en: 'A Canadian-bred cultivar from the 1960s, developed at Agriculture Canada’s Kentville research station in Nova Scotia. It became valued in cooler regions for winter survival and late-season fruit.', fi: 'Kanadalainen 1960-luvun lajike, joka jalostettiin Agriculture Canadan Kentvillen tutkimusasemalla Nova Scotiassa. Se tuli tunnetuksi viileiden alueiden talvenkestävänä ja myöhäisenä lajikkeena.' },
  senga_sengana: { en: 'Created in Germany by Reinhold von Sengbusch and released in 1954. The name combines “Seng” with “ana,” from his wife’s name. Its dark, aromatic fruit made it a classic for freezing, jam and other processing across Europe.', fi: 'Reinhold von Sengbusch jalosti lajikkeen Saksassa; se julkaistiin vuonna 1954. Nimi yhdistää Sengbuschin nimen ja hänen vaimonsa nimestä otetun osan “ana”. Tumman aromaattisen marjan ansiosta siitä tuli eurooppalainen pakastus- ja hilloklassikko.' },
  viktorija: { en: 'The cultivar is described in the existing list as an Estonian/Baltic selection, but a dependable breeder and release date could not be confirmed. Its regional history should be checked against the nursery’s cultivar record.', fi: 'Nykyisessä luettelossa lajike kuvataan virolaiseksi/baltialaiseksi valinnaksi, mutta luotettavaa jalostajaa ja julkaisuvuotta ei voitu varmistaa. Alueellinen historia kannattaa tarkistaa taimiston lajiketiedoista.' },
  frida: { en: 'The current list attributes Frida to Norwegian breeding, but publicly verifiable pedigree and release details were not located. Confirm the cultivar identity and history with a certified Nordic nursery.', fi: 'Nykyinen luettelo liittää Fridan norjalaiseen jalostukseen, mutta julkisesti varmennettavaa sukutaustaa tai julkaisuvuotta ei löytynyt. Varmista lajikkeen tunniste ja historia sertifioidulta pohjoismaiselta taimistolta.' },
};
