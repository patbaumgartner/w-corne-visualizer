import { describe, expect, it } from 'vitest';
import { PHYSICAL_LAYOUT } from '../src/data/physicalLayout';
import { VIAL_MATRIX_MAP } from '../src/data/vialParser';

describe('PHYSICAL_LAYOUT', () => {
  it('defines all 46 keys of the Vial matrix exactly once', () => {
    const matrixIds = VIAL_MATRIX_MAP.flat().filter((id): id is string => id !== null);
    const physicalIds = PHYSICAL_LAYOUT.map((key) => key.id);

    expect(physicalIds).toHaveLength(matrixIds.length);
    expect(new Set(physicalIds).size).toBe(matrixIds.length);
    expect(physicalIds.sort()).toEqual([...matrixIds].sort());
  });

  it('positions thumbs with rotation and assigns hands correctly', () => {
    const thumbs = PHYSICAL_LAYOUT.filter((key) => key.id.includes('_T'));
    expect(thumbs).toHaveLength(6);
    expect(thumbs.every((key) => key.rotation !== undefined && key.rotation !== 0)).toBe(true);

    expect(PHYSICAL_LAYOUT.filter((key) => key.hand === 'left')).toHaveLength(23);
    expect(PHYSICAL_LAYOUT.filter((key) => key.hand === 'right')).toHaveLength(23);
  });

  it('uses positive coordinates for every key', () => {
    for (const key of PHYSICAL_LAYOUT) {
      expect(key.x).toBeGreaterThanOrEqual(0);
      expect(key.y).toBeGreaterThanOrEqual(0);
    }
  });
});
