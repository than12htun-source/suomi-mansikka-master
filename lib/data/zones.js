// Finland's official plant hardiness map has zones I–VIII. Zone I is split
// into 1A and 1B. Descriptions follow the Finnish Meteorological Institute.
export const ZONES_EXPLANATION = [
  {
    zone: 'Zone I (1A / 1B)',
    area: { en: '1A Åland; 1B Helsinki–Rauma and the south-west coast', fi: '1A Ahvenanmaa; 1B Helsinki–Rauma ja lounaisrannikko' },
    desc: {
      en: 'The mildest areas: Åland, the south-west and the southern coast.',
      fi: 'Lauhimmat alueet: Ahvenanmaa, lounaisrannikko ja etelärannikko.',
    },
  },
  {
    zone: 'Zone II',
    area: { en: 'Pori–Savonlinna', fi: 'Pori–Savonlinna' },
    desc: { en: 'The lakes and fields zone.', fi: 'Järvien ja peltojen vyöhyke.' },
  },
  {
    zone: 'Zone III',
    area: { en: 'Vaasa–Kitee', fi: 'Vaasa–Kitee' },
    desc: { en: 'A broad band across central Finland.', fi: 'Laaja vyöhyke Keski-Suomessa.' },
  },
  {
    zone: 'Zone IV',
    area: { en: 'Kokkola–Joensuu', fi: 'Kokkola–Joensuu' },
    desc: { en: 'The hills and plains zone.', fi: 'Mäkiseutujen ja lakeuksien vyöhyke.' },
  },
  {
    zone: 'Zone V',
    area: { en: 'Oulu–Koli', fi: 'Oulu–Koli' },
    desc: { en: 'The plains, bogs and hills zone.', fi: 'Tasankojen, soiden ja vaarojen vyöhyke.' },
  },
  {
    zone: 'Zone VI',
    area: { en: 'Kemi–Ylitornio–Kuhmo', fi: 'Kemi–Ylitornio–Kuhmo' },
    desc: { en: 'From the watershed regions to the gateways of Lapland.', fi: 'Vedenjakajamailta Lapin porteille.' },
  },
  {
    zone: 'Zone VII',
    area: { en: 'Southern and central Lapland', fi: 'Etelä- ja Keski-Lappi' },
    desc: { en: 'Southern and central parts of Lapland.', fi: 'Etelä- ja Keski-Lapin alueet.' },
  },
  {
    zone: 'Zone VIII',
    area: { en: 'Northernmost fell tops', fi: 'Pohjoisimmat tunturipaljakat' },
    desc: { en: 'The exposed fell tops in the far north.', fi: 'Pohjoisimman Lapin avoimet tunturipaljakat.' },
  },
];
