import { describe, expect, it } from 'vitest';
import { charLayerMap, defaultLayouts } from '../src/data/defaultLayouts';

describe('defaultLayouts', () => {
  it('loads the bundled 8-layer Corne layout', () => {
    expect(defaultLayouts).toHaveLength(1);
    const [layout] = defaultLayouts;
    expect(layout.layers).toHaveLength(8);
    expect(layout.layers.map((layer) => layer.name)).toEqual([
      'Base',
      'Nav',
      'Sym',
      'Num',
      'Fun',
      'Mouse',
      'Gaming',
      'Extra',
    ]);
    expect(layout.description).toContain('8-layer');
  });

  it('builds a character map covering letters and symbols', () => {
    expect(charLayerMap.get('a')?.layerIndex).toBe(0);
    expect(charLayerMap.get('Z')?.layerIndex).toBe(0);
    expect(charLayerMap.get('!')?.layerIndex).toBe(2);
    expect(charLayerMap.get('1')?.layerIndex).toBe(3);
  });
});
