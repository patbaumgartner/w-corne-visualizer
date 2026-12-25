import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import type { Layout, Layer, KeyBinding } from '../types';
import { defaultLayouts } from '../data/defaultLayouts';
import { resolveBinding } from '../data/vialParser';

/** How long an LT (layer-tap) key must be held before it activates its layer. */
const LT_HOLD_DELAY_MS = 200;

/**
 * Fallback physical key codes for matrix positions whose binding carries no
 * standard event.code (e.g. `MO(6)`), keyed by QWERTY position. This lets the
 * split Corne layout be simulated on an ordinary keyboard.
 *
 * Only consulted for bindings without explicit codes; every other key is
 * mapped from its parsed `event.code`s.
 */
const FALLBACK_KEY_CODES: Record<string, string> = {
  // Left hand
  L_R0_C0: 'Tab',
  L_R0_C1: 'KeyQ',
  L_R0_C2: 'KeyW',
  L_R0_C3: 'KeyE',
  L_R0_C4: 'KeyR',
  L_R0_C5: 'KeyT',
  L_R1_C0: 'CapsLock',
  L_R1_C1: 'KeyA',
  L_R1_C2: 'KeyS',
  L_R1_C3: 'KeyD',
  L_R1_C4: 'KeyF',
  L_R1_C5: 'KeyG',
  L_R2_C0: 'ShiftLeft',
  L_R2_C1: 'KeyZ',
  L_R2_C2: 'KeyX',
  L_R2_C3: 'KeyC',
  L_R2_C4: 'KeyV',
  L_R2_C5: 'KeyB',
  // Left thumbs
  L_T1: 'Space',
  L_T2: 'AltLeft',
  L_T3: 'MetaLeft',

  // Right hand (inner column first, pinky outermost)
  R_R0_C0: 'KeyY',
  R_R0_C1: 'KeyU',
  R_R0_C2: 'KeyI',
  R_R0_C3: 'KeyO',
  R_R0_C4: 'KeyP',
  R_R0_C5: 'BracketLeft',
  R_R1_C0: 'KeyH',
  R_R1_C1: 'KeyJ',
  R_R1_C2: 'KeyK',
  R_R1_C3: 'KeyL',
  R_R1_C4: 'Semicolon',
  R_R1_C5: 'Quote',
  R_R2_C1: 'KeyN',
  R_R2_C2: 'KeyM',
  R_R2_C3: 'Comma',
  R_R2_C4: 'Period',
  R_R2_C5: 'Slash',
  // Right thumbs
  R_T1: 'Enter',
  R_T2: 'Backspace',
  R_T3: 'Delete',

  // Outer column extras
  L_R3_C0: 'ControlLeft',
  L_R3_C1: 'Escape',
  R_R3_C3: 'ContextMenu',
  R_R3_C4: 'MetaRight',
  R_R3_C5: 'AltRight',
};

export function useKeyboardState() {
  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());
  const [layout] = useState<Layout>(defaultLayouts[0]);

  // The layer selected via the tabs (usually 0), plus any temporary overrides
  // from held MO/LT keys.
  const [selectedLayerIndex, setSelectedLayerIndex] = useState<number>(0);
  const [activeLayerStack, setActiveLayerStack] = useState<Map<string, number>>(new Map());

  const allLayers = layout.layers;

  // The topmost active layer wins; without held layer keys the selected layer shows.
  const currentLayerIndex = useMemo(() => {
    if (activeLayerStack.size === 0) return selectedLayerIndex;
    let highest = selectedLayerIndex;
    for (const layerIdx of activeLayerStack.values()) {
      if (layerIdx > highest) highest = layerIdx;
    }
    return highest;
  }, [selectedLayerIndex, activeLayerStack]);

  // ─── Static map of physical KeyboardEvent.code → Corne key ID (layer 0) ───
  const codeToKeyIdMap = useMemo(() => {
    const map = new Map<string, string>();
    const baseLayer = allLayers[0];
    if (!baseLayer) return map;

    for (const [keyId, binding] of Object.entries(baseLayer.bindings)) {
      const fallback = FALLBACK_KEY_CODES[keyId];
      const codes = binding.code.length > 0 ? binding.code : fallback ? [fallback] : [];
      for (const code of codes) {
        // First one wins: when a code maps to several matrix positions (e.g.
        // KC_ESC on both the top-left key and a thumb key), the first position
        // in row-major order owns the highlight.
        if (!map.has(code)) map.set(code, keyId);
      }
    }
    return map;
  }, [allLayers]);

  // Timers for LT keys
  const ltTimersRef = useRef<Map<string, number>>(new Map());

  // Resolve a layer's bindings (replace transparent with inherited keys)
  const getResolvedLayer = useCallback(
    (layerIndex: number): Layer => {
      const layer = allLayers[layerIndex];
      if (!layer) return allLayers[0];

      const resolvedBindings: Record<string, KeyBinding> = {};
      for (const [keyId, binding] of Object.entries(layer.bindings)) {
        if (binding.isTransparent) {
          resolvedBindings[keyId] = resolveBinding(allLayers, layerIndex, keyId);
        } else {
          resolvedBindings[keyId] = binding;
        }
      }

      return {
        ...layer,
        bindings: resolvedBindings,
      };
    },
    [allLayers],
  );

  // Memoized so the key listeners below are only re-attached when the shown
  // layer actually changes, not on every render.
  const resolvedLayer = useMemo(
    () => getResolvedLayer(currentLayerIndex),
    [getResolvedLayer, currentLayerIndex],
  );

  /** Release every held key, pending layer switch, and LT timer. */
  const clearHeldState = useCallback(() => {
    setActiveKeys((prev) => (prev.size > 0 ? new Set() : prev));
    setActiveLayerStack((prev) => (prev.size > 0 ? new Map() : prev));
    for (const timerId of ltTimersRef.current.values()) clearTimeout(timerId);
    ltTimersRef.current.clear();
  }, []);

  // Keys stay visually "down" if their keyup is missed (window blur via
  // Alt-Tab, switching tabs, …), so reset held state when the window loses
  // focus, and cancel any pending LT timers when the hook unmounts.
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) clearHeldState();
    };
    window.addEventListener('blur', clearHeldState);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const timers = ltTimersRef;
    return () => {
      window.removeEventListener('blur', clearHeldState);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      for (const timerId of timers.current.values()) clearTimeout(timerId);
      timers.current.clear();
    };
  }, [clearHeldState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return; // Ignore auto-repeat for layer logic

      // 1. Identify which physical key on the Corne this corresponds to
      const keyId = codeToKeyIdMap.get(e.code);
      if (!keyId) return;

      setActiveKeys((prev) => {
        const next = new Set(prev);
        next.add(keyId);
        return next;
      });

      // 2. Layer-switching keys act on the layer active at press time:
      //    MO activates immediately, LT activates after the hold delay
      //    (a quick tap sends the inner keycode instead).
      const action = resolvedLayer.bindings[keyId]?.holdAction;
      if (action?.type !== 'layer' || typeof action.layer !== 'number') return;
      const targetLayer = action.layer;

      if (action.activation === 'momentary') {
        setActiveLayerStack((prev) => new Map(prev).set(keyId, targetLayer));
      } else if (action.activation === 'tap') {
        const timerId = window.setTimeout(() => {
          ltTimersRef.current.delete(keyId);
          setActiveLayerStack((prev) => new Map(prev).set(keyId, targetLayer));
        }, LT_HOLD_DELAY_MS);
        ltTimersRef.current.set(keyId, timerId);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const keyId = codeToKeyIdMap.get(e.code);
      if (!keyId) return;

      setActiveKeys((prev) => {
        const next = new Set(prev);
        next.delete(keyId);
        return next;
      });

      // Clear any pending LT timer
      const timerId = ltTimersRef.current.get(keyId);
      if (timerId !== undefined) {
        clearTimeout(timerId);
        ltTimersRef.current.delete(keyId);
      }

      // Remove from active layer stack if it was activating a layer
      setActiveLayerStack((prev) => {
        if (prev.has(keyId)) {
          const next = new Map(prev);
          next.delete(keyId);
          return next;
        }
        return prev;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [codeToKeyIdMap, resolvedLayer]);

  return {
    activeKeys,
    currentLayer: resolvedLayer,
    currentLayerIndex,
    setLayerIndex: setSelectedLayerIndex, // User clicking tabs changes the base selection
    allLayers,
    getResolvedLayer,
    layout,
  };
}
