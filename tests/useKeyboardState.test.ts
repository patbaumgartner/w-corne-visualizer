// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import type { HoldAction, KeyBinding, Layer, Layout } from '../src/types';

const layoutState = vi.hoisted(() => ({
  layout: undefined as Layout | undefined,
}));

vi.mock('../src/data/defaultLayouts', () => ({
  get defaultLayouts() {
    return layoutState.layout ? [layoutState.layout] : [];
  },
}));

import { useKeyboardState } from '../src/hooks/useKeyboardState';

function makeBinding(overrides: Partial<KeyBinding> = {}): KeyBinding {
  return { label: '', code: [], rawCode: 'KC_NO', ...overrides };
}

function layerHoldAction(layer: number): HoldAction {
  return { type: 'layer', layer };
}

function makeLayer(id: string, name: string, bindings: Record<string, KeyBinding>): Layer {
  return { id, name, bindings };
}

function buildTestLayout(): Layout {
  const base = makeLayer('layer-0', 'Base', {
    L_R0_C0: makeBinding({
      label: 'MO(6)',
      subLabel: 'MO',
      holdAction: { type: 'layer', layer: 6, activation: 'momentary' },
      rawCode: 'MO(6)',
    }), // no fallback code, we'll use a different key for tests below
    L_R0_C1: makeBinding({ label: 'A', char: 'a', code: ['KeyA'], rawCode: 'KC_A' }),
    L_R0_C2: makeBinding({
      label: 'W',
      char: 'w',
      code: ['KeyW'],
      subLabel: 'LT 1',
      holdAction: { type: 'layer', layer: 1, activation: 'tap' },
      rawCode: 'LT1(KC_W)',
    }),
    L_R0_C3: makeBinding({
      label: 'NoLayerNumber',
      subLabel: 'L?',
      holdAction: { type: 'layer' },
      rawCode: 'L?',
    }),
    L_R0_C4: makeBinding({
      label: 'NoActivation',
      subLabel: 'NoSubLabel',
      holdAction: { type: 'layer', layer: 4 },
      rawCode: 'L4',
    }),
    L_R0_C5: makeBinding({
      label: 'ModTap',
      subLabel: 'G_T',
      holdAction: { type: 'modifier', modifier: 'LGui' },
      rawCode: 'LGUI_T(KC_T)',
    }),
    L_T1: makeBinding({
      label: 'Space',
      char: ' ',
      subLabel: 'LT 2',
      holdAction: layerHoldAction(2),
      code: ['Space'],
      rawCode: 'LT2(KC_SPACE)',
    }),
  });

  const nav = makeLayer('layer-1', 'Nav', {
    L_R0_C0: makeBinding({ label: '▽', isTransparent: true, rawCode: 'KC_TRNS' }),
    L_R0_C2: makeBinding({ label: 'Nav W', code: ['KeyW'], rawCode: 'KC_W' }),
    L_T1: makeBinding({
      label: 'Space',
      code: ['Space'],
      subLabel: 'MO',
      holdAction: { type: 'layer', layer: 3, activation: 'momentary' },
      rawCode: 'MO(3)',
    }),
  });

  return {
    id: 'test-layout',
    name: 'Test',
    description: 'Test layout',
    layers: [base, nav],
  };
}

function press(code: string) {
  act(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code }));
  });
}

function release(code: string) {
  act(() => {
    window.dispatchEvent(new KeyboardEvent('keyup', { code }));
  });
}

describe('useKeyboardState', () => {
  beforeEach(() => {
    layoutState.layout = buildTestLayout();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('tracks active keys and ignores unknown or repeated keydowns', () => {
    const { result } = renderHook(() => useKeyboardState());

    expect(result.current.currentLayerIndex).toBe(0);
    expect(result.current.activeKeys.size).toBe(0);

    press('KeyA');
    expect(result.current.activeKeys.has('L_R0_C1')).toBe(true);

    press('KeyA');
    expect(result.current.activeKeys.size).toBe(1);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA', repeat: true }));
    });
    expect(result.current.activeKeys.size).toBe(1);

    press('UnmappedCode');
    expect(result.current.activeKeys.size).toBe(1);

    release('UnmappedCode');
    release('KeyA');
    expect(result.current.activeKeys.size).toBe(0);
  });

  it('activates momentary layers on keydown and restores on keyup', () => {
    const { result } = renderHook(() => useKeyboardState());

    press('Tab'); // fallback code for L_R0_C0 = MO(6)
    expect(result.current.currentLayerIndex).toBe(6);
    expect(result.current.currentLayer.name).toBe('Base');
    expect(result.current.currentLayer.bindings.L_R0_C1.label).toBe('A');

    release('Tab');
    expect(result.current.currentLayerIndex).toBe(0);
  });

  it('activates layer-tap keys after the hold delay unless released early', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useKeyboardState());

    press('KeyW');
    expect(result.current.currentLayerIndex).toBe(0);
    act(() => {
      vi.advanceTimersByTime(199);
    });
    expect(result.current.currentLayerIndex).toBe(0);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.currentLayerIndex).toBe(1);
    expect(result.current.currentLayer.name).toBe('Nav');
    release('KeyW');
    expect(result.current.currentLayerIndex).toBe(0);

    // Early release cancels the timer
    press('KeyW');
    release('KeyW');
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current.currentLayerIndex).toBe(0);
  });

  it('uses the highest active layer when multiple layers are held', () => {
    const { result } = renderHook(() => useKeyboardState());

    act(() => {
      result.current.setLayerIndex(1);
    });
    expect(result.current.currentLayerIndex).toBe(1);

    // Layer override not higher than the selected layer keeps the selected layer.
    act(() => {
      result.current.setLayerIndex(6);
    });
    press('Tab');
    expect(result.current.currentLayerIndex).toBe(6);
    release('Tab');

    act(() => {
      result.current.setLayerIndex(1);
    });
    // On the active Nav layer (1), Space is MO(3), not the base layer's LT2.
    press('Space');
    expect(result.current.currentLayerIndex).toBe(3);
    release('Space');
    // Layer stack empty -> falls back to selected layer
    expect(result.current.currentLayerIndex).toBe(1);
  });

  it('handles layer switches without a numeric target, activation mode, or modifier hold actions', () => {
    const { result } = renderHook(() => useKeyboardState());

    press('KeyE'); // holdAction.type === 'layer', layer === undefined
    expect(result.current.currentLayerIndex).toBe(0);
    release('KeyE');

    press('KeyR'); // holdAction.type === 'layer', layer 4, but no activation mode
    expect(result.current.currentLayerIndex).toBe(0);
    release('KeyR');

    press('KeyT'); // holdAction.type === 'modifier'
    expect(result.current.currentLayerIndex).toBe(0);
    release('KeyT');
  });

  it('ignores keys that are unmapped on the active layer', () => {
    const { result } = renderHook(() => useKeyboardState());

    act(() => {
      result.current.setLayerIndex(1);
    });
    press('KeyA'); // L_R0_C1 has no binding on layer 1
    expect(result.current.activeKeys.has('L_R0_C1')).toBe(true);
    expect(result.current.currentLayerIndex).toBe(1);
    release('KeyA');
  });

  it('resolves transparent bindings and handles out-of-range layer indices', () => {
    const { result } = renderHook(() => useKeyboardState());

    expect(result.current.getResolvedLayer(1).bindings.L_R0_C0).toEqual(
      result.current.allLayers[0].bindings.L_R0_C0,
    );
    expect(result.current.getResolvedLayer(99)).toBe(result.current.allLayers[0]);
  });

  it('handles a layout without any layers', () => {
    layoutState.layout = { id: 'empty', name: 'Empty', description: '', layers: [] };
    const { result } = renderHook(() => useKeyboardState());

    expect(result.current.allLayers).toEqual([]);
    expect(result.current.currentLayerIndex).toBe(0);
    expect(result.current.currentLayer).toBeUndefined();

    press('KeyA');
    release('KeyA');
    expect(result.current.activeKeys.size).toBe(0);
  });

  it('keeps the first key when several positions share an event code', () => {
    layoutState.layout = {
      id: 'dup',
      name: 'Dup',
      description: '',
      layers: [
        makeLayer('layer-0', 'Base', {
          FIRST: makeBinding({ label: 'First', code: ['KeyA'], rawCode: 'KC_A' }),
          SECOND: makeBinding({ label: 'Second', code: ['KeyA'], rawCode: 'KC_A' }),
        }),
      ],
    };
    const { result } = renderHook(() => useKeyboardState());

    press('KeyA');
    expect(result.current.activeKeys.has('FIRST')).toBe(true);
    expect(result.current.activeKeys.has('SECOND')).toBe(false);
    release('KeyA');
  });

  it('clears held keys and layer overrides when the window blurs', () => {
    const { result } = renderHook(() => useKeyboardState());

    press('Tab'); // MO(6) via fallback from L_R0_C0 → layer 6 held active
    expect(result.current.currentLayerIndex).toBe(6);

    act(() => {
      window.dispatchEvent(new Event('blur'));
    });

    expect(result.current.activeKeys.size).toBe(0);
    expect(result.current.currentLayerIndex).toBe(0);
  });

  it('cancels pending layer-tap timers when the window blurs', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useKeyboardState());

    press('KeyW'); // LT1 pending
    act(() => {
      window.dispatchEvent(new Event('blur'));
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(result.current.currentLayerIndex).toBe(0);
  });

  it('clears held state when the document becomes hidden', () => {
    const { result } = renderHook(() => useKeyboardState());

    press('Tab'); // MO(6) via fallback
    expect(result.current.currentLayerIndex).toBe(6);

    // While visible, a visibilitychange is a no-op.
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.currentLayerIndex).toBe(6);

    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(result.current.activeKeys.size).toBe(0);
    expect(result.current.currentLayerIndex).toBe(0);
  });

  it('cancels pending layer-tap timers on unmount', () => {
    vi.useFakeTimers();
    const { unmount } = renderHook(() => useKeyboardState());

    press('KeyW'); // LT1 pending
    expect(vi.getTimerCount()).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);

    act(() => {
      vi.advanceTimersByTime(500);
    });
  });

  it('handles keys with no code and no fallback (renders but does not activate)', () => {
    layoutState.layout = {
      id: 'no-code',
      name: 'NoCode',
      description: '',
      layers: [
        makeLayer('layer-0', 'Base', {
          NO_CODE_KEY: makeBinding({ label: 'NoCode', rawCode: 'KC_NO_CODE' }),
        }),
      ],
    };
    const { result } = renderHook(() => useKeyboardState());

    // Tab has no binding in this layout (we replaced it), so pressing Tab should
    // result in no active keys, matching the "no code, no fallback" branch.
    press('Tab');
    expect(result.current.activeKeys.size).toBe(0);
    release('Tab');

    // Now press an unmapped key
    press('UnmappedKey');
    expect(result.current.activeKeys.size).toBe(0);
    release('UnmappedKey');
  });

  it('does not clear state when clearHeldState is called on empty state', () => {
    const { result } = renderHook(() => useKeyboardState());

    // State is already empty
    expect(result.current.activeKeys.size).toBe(0);
    expect(result.current.currentLayerIndex).toBe(0);

    act(() => {
      window.dispatchEvent(new Event('blur'));
    });

    expect(result.current.activeKeys.size).toBe(0);
    expect(result.current.currentLayerIndex).toBe(0);
  });
});
