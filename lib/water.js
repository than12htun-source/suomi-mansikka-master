// Water-need calculation for the drip-irrigation calculator.
//
// NOTE: the liters-per-plant numbers are estimates, not verified agronomic values
// (see SPIKE-04 in the issue list). Change them here; the unit tests show what is expected.

export const WATER_STAGES = ['vegetative', 'flowering', 'fruiting'];

export const LITERS_PER_PLANT = { vegetative: 0.3, flowering: 0.5, fruiting: 0.75 };
export const HEAT_THRESHOLD_C = 24; // strictly above this temperature the heat factor applies
export const HEAT_FACTOR = 1.3;

// Luke/MTT strawberry drip-irrigation study: 0.7-0.8 L/plant/week in
// establishment year and about 3 L/plant/week for a bearing crop in season.
export const DRIP_LITERS_PER_PLANT_WEEK = { establishment: 0.75, bearing: 3 };

export function calculateDripWater(plants, stage) {
  return Math.round(plants * (DRIP_LITERS_PER_PLANT_WEEK[stage] ?? DRIP_LITERS_PER_PLANT_WEEK.establishment));
}

/**
 * Estimated daily water need in liters for a whole field.
 * @param {number} plants number of plants (>= 0)
 * @param {'vegetative'|'flowering'|'fruiting'} stage growth stage
 * @param {number} temp average temperature in °C
 */
export function calculateWater(plants, stage, temp) {
  let factor = LITERS_PER_PLANT[stage] ?? LITERS_PER_PLANT.vegetative;
  if (temp > HEAT_THRESHOLD_C) factor *= HEAT_FACTOR;
  return Math.round(plants * factor);
}
