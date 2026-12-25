import { describe, expect, it } from 'vitest';
import {
  VIAL_MATRIX_MAP,
  buildCharMap,
  parseVialConfig,
  parseVialLayout,
  resolveBinding,
} from '../src/data/vialParser';
import type { KeyBinding, Layer } from '../src/types';

// Positions follow VIAL_MATRIX_MAP (4 rows x 12 columns, 46 physical keys).
const baseMatrix: (string | number)[][] = [
  [
    'KC_A',
    'KC_1',
    'KC_EXLM',
    'LGUI_T(KC_Q)',
    'LT1(KC_SPACE)',
    'MO(6)',
    'LALT(KC_TAB)',
    'KC_TRNS',
    'UNKNOWN_KEY',
    'KC_Q',
    'KC_Z',
    -1,
  ],
  [
    '-1',
    'KC_MINUS',
    'KC_TRNS',
    'LCTL_T(KC_D)',
    'LT2(KC_UNKNOWN)',
    'MO(9)',
    'KC_NO',
    'KC_ENT',
    'KC_ESC',
    'KC_LEFT',
    'KC_F1',
    'KC_MPLY',
  ],
  [
    'RSFT_T(KC_UNKNOWN)',
    'KC_TRNS',
    'KC_TRNS',
    'KC_TRNS',
    'KC_TRNS',
    'KC_TRNS',
    -1,
    'KC_TRNS',
    'KC_TRNS',
    'KC_TRNS',
    'KC_TRNS',
    'KC_TRNS',
  ],
  [
    'KC_TRNS',
    'KC_TRNS',
    -1,
    'LALT(KC_UNKNOWN)',
    'KC_TRNS',
    'KC_TRNS',
    'KC_TRNS',
    'KC_TRNS',
    'KC_TRNS',
    'KC_TRNS',
    'KC_TRNS',
    'KC_TRNS',
  ],
];

const emptyMatrix: (string | number)[][] = Array.from({ length: 4 }, () =>
  Array.from({ length: 12 }, () => 'KC_TRNS'),
);

describe('VIAL_MATRIX_MAP', () => {
  it('maps the 46 physical keys of a 4x12 Corne matrix', () => {
    expect(VIAL_MATRIX_MAP).toHaveLength(4);
    expect(VIAL_MATRIX_MAP[0]).toHaveLength(12);
    const ids = VIAL_MATRIX_MAP.flat().filter((id): id is string => id !== null);
    expect(ids).toHaveLength(46);
    expect(new Set(ids).size).toBe(46);
    expect(VIAL_MATRIX_MAP[2][6]).toBeNull();
    expect(VIAL_MATRIX_MAP[3][2]).toBeNull();
    expect(VIAL_MATRIX_MAP[0][6]).toBe('R_R0_C0');
  });
});

describe('parseVialLayout', () => {
  it('parses all supported QMK keycode forms', () => {
    const layers = parseVialLayout([baseMatrix]);
    const b = layers[0].bindings;

    expect(b.L_R0_C0).toEqual({
      label: 'A',
      char: 'a',
      code: ['KeyA'],
      rawCode: 'KC_A',
    });
    expect(b.L_R0_C1).toMatchObject({ label: '1', char: '1', code: ['Digit1'] });
    expect(b.L_R0_C2).toMatchObject({ label: '!', char: '!' });

    // Mod-tap with known and unknown inner keycode
    expect(b.L_R0_C3).toEqual({
      label: 'Q',
      subLabel: 'G_T',
      char: 'q',
      code: ['KeyQ'],
      holdAction: { type: 'modifier', modifier: 'LGui' },
      rawCode: 'LGUI_T(KC_Q)',
    });
    expect(b.L_R2_C0).toMatchObject({
      label: 'KC_UNKNOWN',
      subLabel: 'S_T',
      code: [],
      holdAction: { type: 'modifier', modifier: 'RSft' },
    });
    expect(b.L_R1_C3).toMatchObject({
      label: 'D',
      subLabel: 'C_T',
      holdAction: { type: 'modifier', modifier: 'LCtl' },
    });

    // Layer-tap with known and unknown inner keycode
    expect(b.L_R0_C4).toEqual({
      label: 'Space',
      subLabel: 'LT 1',
      char: ' ',
      code: ['Space'],
      holdAction: { type: 'layer', layer: 1, activation: 'tap' },
      rawCode: 'LT1(KC_SPACE)',
    });
    expect(b.L_R1_C4).toEqual({
      label: 'KC_UNKNOWN',
      subLabel: 'LT 2',
      code: [],
      holdAction: { type: 'layer', layer: 2, activation: 'tap' },
      rawCode: 'LT2(KC_UNKNOWN)',
    });

    // Momentary layers: known name and fallback
    expect(b.L_R0_C5).toEqual({
      label: 'MO(6)',
      subLabel: 'Gaming',
      code: [],
      holdAction: { type: 'layer', layer: 6, activation: 'momentary' },
      rawCode: 'MO(6)',
    });
    expect(b.L_R1_C5).toEqual({
      label: 'MO(9)',
      subLabel: 'L9',
      code: [],
      holdAction: { type: 'layer', layer: 9, activation: 'momentary' },
      rawCode: 'MO(9)',
    });

    // Modifier + key combo with known and unknown inner keycode
    expect(b.R_R0_C0).toEqual({
      label: 'A+Tab',
      code: [],
      rawCode: 'LALT(KC_TAB)',
    });
    expect(b.R_R0_C2).toMatchObject({ label: 'UNKNOWN_KEY', rawCode: 'UNKNOWN_KEY' });
    expect(b.L_T1).toEqual({ label: 'A+UNKNOWN', code: [], rawCode: 'LALT(KC_UNKNOWN)' });

    // -1 and '-1' mean no key
    expect(b.R_R0_C5).toEqual({ label: '', code: [], rawCode: '-1' });
    expect(b.L_R1_C0).toEqual({ label: '', code: [], rawCode: '-1' });

    // Transparent, KC_NO, unknown keycode
    expect(b.R_R0_C1).toEqual({
      label: '▽',
      code: [],
      isTransparent: true,
      rawCode: 'KC_TRNS',
    });
    expect(b.R_R1_C0).toEqual({ label: '', code: [], rawCode: 'KC_NO' });

    // Named aliases and special categories
    expect(b.L_R1_C1).toMatchObject({ label: '-', char: '-', code: ['Minus'] });
    expect(b.R_R1_C1).toMatchObject({ label: 'Enter', char: '\n', code: ['Enter'] });
    expect(b.R_R1_C2).toMatchObject({ label: 'Esc', code: ['Escape'] });
    expect(b.R_R1_C3).toMatchObject({ label: '←', code: ['ArrowLeft'] });
    expect(b.R_R1_C4).toMatchObject({ label: 'F1', code: ['F1'] });
    expect(b.R_R1_C5).toMatchObject({ label: '⏯' });
  });

  it('names layers from LAYER_NAMES with a fallback', () => {
    const layers = parseVialLayout(Array.from({ length: 9 }, () => emptyMatrix));
    expect(layers.map((layer) => layer.name)).toEqual([
      'Base',
      'Nav',
      'Sym',
      'Num',
      'Fun',
      'Mouse',
      'Gaming',
      'Extra',
      'Layer 8',
    ]);
    expect(layers[3].id).toBe('layer-3');
  });

  it('ignores matrix positions that do not exist', () => {
    // 5th row has no physical keys; row length < 12 leaves colIndex unmapped.
    const extraRow = [...emptyMatrix, ['KC_A']];
    const layers = parseVialLayout([extraRow]);
    expect(Object.keys(layers[0].bindings)).toHaveLength(46);
  });
});

describe('parseVialConfig', () => {
  it('creates a Layout from a .vil config', () => {
    const layout = parseVialConfig({ layout: [baseMatrix, emptyMatrix] });
    expect(layout.id).toBe('vial-import');
    expect(layout.name).toBe('Vial Layout');
    expect(layout.description).toBe('2-layer layout imported from Vial config');
    expect(layout.layers).toHaveLength(2);
  });
});

describe('resolveBinding', () => {
  it('resolves transparent bindings through lower layers', () => {
    const withA = [['KC_A', ...Array.from({ length: 11 }, () => 'KC_NO')], ...emptyMatrix.slice(1)];
    const layers: Layer[] = parseVialLayout([withA, emptyMatrix]);
    expect(resolveBinding(layers, 1, 'L_R0_C0')).toEqual(layers[0].bindings.L_R0_C0);
  });

  it('returns an empty binding when all layers are transparent or missing', () => {
    const layers = parseVialLayout([emptyMatrix]);
    expect(resolveBinding(layers, 0, 'L_R0_C0')).toEqual({
      label: '',
      code: [],
      rawCode: 'KC_NO',
    });
    expect(resolveBinding(layers, 5, 'L_R0_C0')).toEqual({
      label: '',
      code: [],
      rawCode: 'KC_NO',
    });
  });
});

describe('buildCharMap', () => {
  it('maps characters to the lowest layer that produces them', () => {
    const base = [
      ['KC_A', 'KC_B', ...Array.from({ length: 10 }, () => 'KC_NO')],
      ...emptyMatrix.slice(1),
    ];
    const symbols = [
      ['KC_EXLM', 'KC_AT', ...Array.from({ length: 10 }, () => 'KC_NO')],
      ...emptyMatrix.slice(1),
    ];
    const transparent = emptyMatrix;
    const layers = parseVialLayout([base, transparent, symbols]);
    const charMap = buildCharMap(layers);

    expect(charMap.get('a')).toEqual({
      char: 'a',
      layerIndex: 0,
      keyId: 'L_R0_C0',
      layerName: 'Base',
    });
    // Uppercase letters map to base (Shift)
    expect(charMap.get('A')).toEqual({
      char: 'A',
      layerIndex: 0,
      keyId: 'L_R0_C0',
      layerName: 'Base (Shift)',
    });
    // Transparent binding resolves to base char, but base (lower layer) wins
    expect(charMap.get('b')).toEqual({
      char: 'b',
      layerIndex: 0,
      keyId: 'L_R0_C1',
      layerName: 'Base',
    });
    // Higher layer char
    expect(charMap.get('!')).toEqual({
      char: '!',
      layerIndex: 2,
      keyId: 'L_R0_C0',
      layerName: 'Sym',
    });
    // Transparent with no underlying char does not create an entry
    expect(charMap.has('▽')).toBe(false);
  });

  it('does not overwrite an explicit uppercase mapping', () => {
    const binding = (char: string): KeyBinding => ({ label: char, char, code: [], rawCode: char });
    const layers: Layer[] = [
      { id: 'l0', name: 'Base', bindings: { L_R0_C0: binding('a') } },
      { id: 'l1', name: 'Upper', bindings: { L_R0_C1: binding('A') } },
    ];
    const charMap = buildCharMap(layers);
    expect(charMap.get('A')).toEqual({
      char: 'A',
      layerIndex: 1,
      keyId: 'L_R0_C1',
      layerName: 'Upper',
    });
  });
});
