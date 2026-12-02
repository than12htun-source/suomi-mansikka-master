// Cities offered in the weather card when the visitor does not share their location.
// One city per region of Finland. To add a place, add one object here.

export const PRESET_LOCATIONS = [
  { id: 'helsinki', name: { fi: 'Helsinki', en: 'Helsinki' }, lat: 60.17, lon: 24.94 },
  { id: 'turku', name: { fi: 'Turku', en: 'Turku' }, lat: 60.45, lon: 22.27 },
  { id: 'tampere', name: { fi: 'Tampere', en: 'Tampere' }, lat: 61.5, lon: 23.76 },
  { id: 'jyvaskyla', name: { fi: 'Jyväskylä', en: 'Jyväskylä' }, lat: 62.24, lon: 25.75 },
  { id: 'joensuu', name: { fi: 'Joensuu', en: 'Joensuu' }, lat: 62.6, lon: 29.76 },
  { id: 'oulu', name: { fi: 'Oulu', en: 'Oulu' }, lat: 65.01, lon: 25.47 },
  { id: 'rovaniemi', name: { fi: 'Rovaniemi', en: 'Rovaniemi' }, lat: 66.5, lon: 25.73 },
];

export const DEFAULT_LOCATION_ID = 'helsinki';

export const getPresetLocation = (id) => PRESET_LOCATIONS.find((l) => l.id === id);
