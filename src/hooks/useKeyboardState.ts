import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import type { Layout, Layer } from '../types';
import { defaultLayouts } from '../data/defaultLayouts';
import { resolveBinding } from '../data/vialParser';

export function useKeyboardState() {
    const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());
    const [layout] = useState<Layout>(defaultLayouts[0]);

    // We actively track the 'base' layer the user selected (usually 0, but tabs can change it)
    // plus any temporary overrides from held keys.
    const [selectedLayerIndex, setSelectedLayerIndex] = useState<number>(0);
    const [activeLayerStack, setActiveLayerStack] = useState<Map<string, number>>(new Map());

    const allLayers = layout.layers;

    // Derived current layer index: max(selected, ...active_overrides)
    // Actually, usually the topmost active layer wins.
    const currentLayerIndex = useMemo(() => {
        if (activeLayerStack.size === 0) return selectedLayerIndex;
        // Find the highest layer index in the stack
        let highest = selectedLayerIndex;
        for (const layerIdx of activeLayerStack.values()) {
            if (layerIdx > highest) highest = layerIdx;
        }
        return highest;
    }, [selectedLayerIndex, activeLayerStack]);

    // ─── Create a static map of Physical Key Code -> Key ID (based on Layer 0) ───
    // This allows us to simulate the Corne layout on a standard keyboard.
    // e.g. Physical 'Space' -> 'L_T1' (if mapped there on Layer 0)
    // 
    // We also define a fallback map for keys that don't have a standard code (like MO/TO)
    // based on QWERTY position.
    const codeToKeyIdMap = useMemo(() => {
        const map = new Map<string, string>();
        const baseLayer = allLayers[0];
        if (!baseLayer) return map;

        // Fallback QWERTY map for keys without codes (e.g., MO, TO)
        const DEFAULT_KEY_CODES: Record<string, string> = {
            // Left Hand
            'L_R0_C0': 'Tab', 'L_R0_C1': 'KeyQ', 'L_R0_C2': 'KeyW', 'L_R0_C3': 'KeyE', 'L_R0_C4': 'KeyR', 'L_R0_C5': 'KeyT',
            'L_R1_C0': 'CapsLock', 'L_R1_C1': 'KeyA', 'L_R1_C2': 'KeyS', 'L_R1_C3': 'KeyD', 'L_R1_C4': 'KeyF', 'L_R1_C5': 'KeyG',
            'L_R2_C0': 'ShiftLeft', 'L_R2_C1': 'KeyZ', 'L_R2_C2': 'KeyX', 'L_R2_C3': 'KeyC', 'L_R2_C4': 'KeyV', 'L_R2_C5': 'KeyB',
            // Left Thumbs
            'L_T1': 'Space', 'L_T2': 'AlLeft', 'L_T3': 'MetaLeft',

            // Right Hand (assuming standard split mapping)
            'R_R0_C0': 'KeyY', 'R_R0_C1': 'KeyU', 'R_R0_C2': 'KeyI', 'R_R0_C3': 'KeyO', 'R_R0_C4': 'KeyP', 'R_R0_C5': 'BracketLeft',
            'R_R1_C0': 'KeyH', 'R_R1_C1': 'KeyJ', 'R_R1_C2': 'KeyK', 'R_R1_C3': 'KeyL', 'R_R1_C4': 'Semicolon', 'R_R1_C5': 'Quote',
            'R_R2_C1': 'KeyN', 'R_R2_C2': 'KeyM', 'R_R2_C3': 'Comma', 'R_R2_C4': 'Period', 'R_R2_C5': 'Slash',
            // Right Thumbs
            'R_T1': 'Enter', 'R_T2': 'Backspace', 'R_T3': 'Delete',

            // Outer Columns (extra keys)
            'L_R3_C0': 'ControlLeft', // LCtrl
            'L_R3_C1': 'Escape',      // Tab (moved position, but maybe user uses Escape physically?) - wait, Vil says Tab is at L_R3_C1 in original...
            // Actually, we should just map reasonable defaults.
            'R_R3_C3': 'ContextMenu', // Menu
            'R_R3_C4': 'MetaRight',   // RGui
            'R_R3_C5': 'AltRight',    // RAlt
        };

        for (const [keyId, binding] of Object.entries(baseLayer.bindings)) {
            // Priority 1: Use explicit codes from the binding (e.g. KC_A -> KeyA)
            if (binding.code.length > 0) {
                binding.code.forEach(c => map.set(c, keyId));
            }
            // Priority 2: Use fallback if no code is present (e.g. MO(6))
            else {
                const fallbackCode = DEFAULT_KEY_CODES[keyId];
                if (fallbackCode) {
                    map.set(fallbackCode, keyId);
                }
            }
        }
        return map;
    }, [allLayers]);

    // Timers for LT keys
    const ltTimersRef = useRef<Map<string, number>>(new Map());

    // Resolve a layer's bindings (replace transparent with inherited keys)
    const getResolvedLayer = useCallback((layerIndex: number): Layer => {
        const layer = allLayers[layerIndex];
        if (!layer) return allLayers[0];

        const resolvedBindings: Record<string, typeof layer.bindings[string]> = {};
        for (const [keyId, bindingEntry] of Object.entries(layer.bindings)) {
            const binding = bindingEntry as import('../types').KeyBinding;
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
    }, [allLayers]);

    const resolvedLayer = getResolvedLayer(currentLayerIndex);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.repeat) return; // Ignore auto-repeat for layer logic

            // 1. Identify which physical key on the Corne this corresponds to
            const keyId = codeToKeyIdMap.get(e.code);
            if (!keyId) return;

            setActiveKeys(prev => {
                const next = new Set(prev);
                next.add(keyId);
                return next;
            });

            // 2. Check the binding ON THE CURRENTLY ACTIVE LAYER
            // (Standard behavior: layer switches affect subsequent key presses, 
            // but holding a key that is already down doesn't change its function usually.
            // However, here we are pressing a NEW key described by e.code)
            const binding = resolvedLayer.bindings[keyId];
            if (!binding) return;

            // 3. Handle Layer Switching Logic
            const action = binding.holdAction;
            if (action?.type === 'layer' && typeof action.layer === 'number') {
                const targetLayer = action.layer;

                // If it's a Momentary Layer (MO), switch immediately
                if (binding.subLabel?.startsWith('MO')) {
                    setActiveLayerStack(prev => new Map(prev).set(keyId, targetLayer));
                }
                // If it's a Layer Tap (LT), wait 200ms
                else if (binding.subLabel?.startsWith('LT')) {
                    const timerId = window.setTimeout(() => {
                        setActiveLayerStack(prev => new Map(prev).set(keyId, targetLayer));
                    }, 200); // 200ms delay
                    ltTimersRef.current.set(keyId, timerId);
                }
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            const keyId = codeToKeyIdMap.get(e.code);
            if (!keyId) return;

            setActiveKeys(prev => {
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
            setActiveLayerStack(prev => {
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
    }, [codeToKeyIdMap, resolvedLayer]); // Dependency on resolvedLayer ensures we use current bindings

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
