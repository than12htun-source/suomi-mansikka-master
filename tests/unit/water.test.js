import { describe, expect, it } from 'vitest';
import { calculateWater, HEAT_FACTOR, HEAT_THRESHOLD_C, LITERS_PER_PLANT } from '@/lib/water';

describe('calculateWater', () => {
  // [plants, stage, temperature °C, expected liters/day]
  it.each([
    [1000, 'vegetative', 20, 300],
    [1000, 'flowering', 20, 500],
    [1000, 'fruiting', 20, 750],
    [10000, 'fruiting', 22, 7500], // the app's default inputs
    [1000, 'fruiting', 24, 750], // exactly 24°C: no heat factor yet
    [1000, 'fruiting', 25, 975], // above 24°C: x1.3
    [1000, 'flowering', 30, 650],
    [0, 'fruiting', 30, 0], // no plants -> no water
    [3, 'vegetative', 20, 1], // 0.9 L is rounded to a whole liter
    [1000, 'unknown-stage', 20, 300], // unknown stage falls back to vegetative
  ])('%i plants, %s, %i°C -> %i L/day', (plants, stage, temp, expected) => {
    expect(calculateWater(plants, stage, temp)).toBe(expected);
  });

  it('applies the heat factor only above the threshold', () => {
    const cool = calculateWater(1000, 'fruiting', HEAT_THRESHOLD_C);
    const hot = calculateWater(1000, 'fruiting', HEAT_THRESHOLD_C + 1);
    expect(hot).toBe(Math.round(1000 * LITERS_PER_PLANT.fruiting * HEAT_FACTOR));
    expect(hot).toBeGreaterThan(cool);
  });

  it('needs more water in later growth stages', () => {
    const { vegetative, flowering, fruiting } = LITERS_PER_PLANT;
    expect(vegetative).toBeLessThan(flowering);
    expect(flowering).toBeLessThan(fruiting);
  });
});
