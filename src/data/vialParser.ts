import type { KeyBinding, Layer, Layout, CharLayerMapping } from '../types';

// ─── Matrix Position to Physical Key ID Mapping ─────────────────────────
// Maps [row][col] of the Vial 4×12 matrix to physical key IDs.
// null = no physical key at that matrix position (-1 in Vial).
export const VIAL_MATRIX_MAP: (string | null)[][] = [
    // Row 0: left 6 cols + right 6 cols
    ['L_R0_C0', 'L_R0_C1', 'L_R0_C2', 'L_R0_C3', 'L_R0_C4', 'L_R0_C5',
        'R_R0_C0', 'R_R0_C1', 'R_R0_C2', 'R_R0_C3', 'R_R0_C4', 'R_R0_C5'],
    // Row 1
    ['L_R1_C0', 'L_R1_C1', 'L_R1_C2', 'L_R1_C3', 'L_R1_C4', 'L_R1_C5',
        'R_R1_C0', 'R_R1_C1', 'R_R1_C2', 'R_R1_C3', 'R_R1_C4', 'R_R1_C5'],
    // Row 2 (right inner key absent)
    ['L_R2_C0', 'L_R2_C1', 'L_R2_C2', 'L_R2_C3', 'L_R2_C4', 'L_R2_C5',
        null, 'R_R2_C1', 'R_R2_C2', 'R_R2_C3', 'R_R2_C4', 'R_R2_C5'],
    // Row 3: extra left, thumbs, extra right
    ['L_R3_C0', 'L_R3_C1', null, 'L_T1', 'L_T2', 'L_T3',
        'R_T1', 'R_T2', 'R_T3', 'R_R3_C3', 'R_R3_C4', 'R_R3_C5'],
];

// ─── QMK Keycode Database ───────────────────────────────────────────────
interface KeycodeInfo {
    label: string;
    char?: string;       // Printable char for typing exercises
    eventCode?: string;  // JS event.code
    isModifier?: boolean;
    isNav?: boolean;
    isMedia?: boolean;
    isMouse?: boolean;
}

const QMK: Record<string, KeycodeInfo> = {
    // ── Letters ──
    'KC_A': { label: 'A', char: 'a', eventCode: 'KeyA' },
    'KC_B': { label: 'B', char: 'b', eventCode: 'KeyB' },
    'KC_C': { label: 'C', char: 'c', eventCode: 'KeyC' },
    'KC_D': { label: 'D', char: 'd', eventCode: 'KeyD' },
    'KC_E': { label: 'E', char: 'e', eventCode: 'KeyE' },
    'KC_F': { label: 'F', char: 'f', eventCode: 'KeyF' },
    'KC_G': { label: 'G', char: 'g', eventCode: 'KeyG' },
    'KC_H': { label: 'H', char: 'h', eventCode: 'KeyH' },
    'KC_I': { label: 'I', char: 'i', eventCode: 'KeyI' },
    'KC_J': { label: 'J', char: 'j', eventCode: 'KeyJ' },
    'KC_K': { label: 'K', char: 'k', eventCode: 'KeyK' },
    'KC_L': { label: 'L', char: 'l', eventCode: 'KeyL' },
    'KC_M': { label: 'M', char: 'm', eventCode: 'KeyM' },
    'KC_N': { label: 'N', char: 'n', eventCode: 'KeyN' },
    'KC_O': { label: 'O', char: 'o', eventCode: 'KeyO' },
    'KC_P': { label: 'P', char: 'p', eventCode: 'KeyP' },
    'KC_Q': { label: 'Q', char: 'q', eventCode: 'KeyQ' },
    'KC_R': { label: 'R', char: 'r', eventCode: 'KeyR' },
    'KC_S': { label: 'S', char: 's', eventCode: 'KeyS' },
    'KC_T': { label: 'T', char: 't', eventCode: 'KeyT' },
    'KC_U': { label: 'U', char: 'u', eventCode: 'KeyU' },
    'KC_V': { label: 'V', char: 'v', eventCode: 'KeyV' },
    'KC_W': { label: 'W', char: 'w', eventCode: 'KeyW' },
    'KC_X': { label: 'X', char: 'x', eventCode: 'KeyX' },
    'KC_Y': { label: 'Y', char: 'y', eventCode: 'KeyY' },
    'KC_Z': { label: 'Z', char: 'z', eventCode: 'KeyZ' },

    // ── Digits ──
    'KC_1': { label: '1', char: '1', eventCode: 'Digit1' },
    'KC_2': { label: '2', char: '2', eventCode: 'Digit2' },
    'KC_3': { label: '3', char: '3', eventCode: 'Digit3' },
    'KC_4': { label: '4', char: '4', eventCode: 'Digit4' },
    'KC_5': { label: '5', char: '5', eventCode: 'Digit5' },
    'KC_6': { label: '6', char: '6', eventCode: 'Digit6' },
    'KC_7': { label: '7', char: '7', eventCode: 'Digit7' },
    'KC_8': { label: '8', char: '8', eventCode: 'Digit8' },
    'KC_9': { label: '9', char: '9', eventCode: 'Digit9' },
    'KC_0': { label: '0', char: '0', eventCode: 'Digit0' },

    // ── Shifted Symbols ──
    'KC_EXLM': { label: '!', char: '!' },
    'KC_AT': { label: '@', char: '@' },
    'KC_HASH': { label: '#', char: '#' },
    'KC_DLR': { label: '$', char: '$' },
    'KC_PERC': { label: '%', char: '%' },
    'KC_CIRC': { label: '^', char: '^' },
    'KC_AMPR': { label: '&', char: '&' },
    'KC_ASTR': { label: '*', char: '*' },
    'KC_LPRN': { label: '(', char: '(' },
    'KC_RPRN': { label: ')', char: ')' },
    'KC_UNDS': { label: '_', char: '_' },
    'KC_PLUS': { label: '+', char: '+' },
    'KC_LCBR': { label: '{', char: '{' },
    'KC_RCBR': { label: '}', char: '}' },
    'KC_PIPE': { label: '|', char: '|' },
    'KC_TILD': { label: '~', char: '~' },
    'KC_COLN': { label: ':', char: ':' },
    'KC_DQUO': { label: '"', char: '"' },
    'KC_LT': { label: '<', char: '<' },
    'KC_GT': { label: '>', char: '>' },
    'KC_QUES': { label: '?', char: '?' },

    // ── Basic Symbols (unshifted) ──
    'KC_MINUS': { label: '-', char: '-', eventCode: 'Minus' },
    'KC_MINS': { label: '-', char: '-', eventCode: 'Minus' },
    'KC_EQUAL': { label: '=', char: '=', eventCode: 'Equal' },
    'KC_EQL': { label: '=', char: '=', eventCode: 'Equal' },
    'KC_LBRACKET': { label: '[', char: '[', eventCode: 'BracketLeft' },
    'KC_LBRC': { label: '[', char: '[', eventCode: 'BracketLeft' },
    'KC_RBRACKET': { label: ']', char: ']', eventCode: 'BracketRight' },
    'KC_RBRC': { label: ']', char: ']', eventCode: 'BracketRight' },
    'KC_BSLASH': { label: '\\', char: '\\', eventCode: 'Backslash' },
    'KC_BSLS': { label: '\\', char: '\\', eventCode: 'Backslash' },
    'KC_SCOLON': { label: ';', char: ';', eventCode: 'Semicolon' },
    'KC_SCLN': { label: ';', char: ';', eventCode: 'Semicolon' },
    'KC_QUOTE': { label: "'", char: "'", eventCode: 'Quote' },
    'KC_QUOT': { label: "'", char: "'", eventCode: 'Quote' },
    'KC_GRAVE': { label: '`', char: '`', eventCode: 'Backquote' },
    'KC_GRV': { label: '`', char: '`', eventCode: 'Backquote' },
    'KC_COMMA': { label: ',', char: ',', eventCode: 'Comma' },
    'KC_COMM': { label: ',', char: ',', eventCode: 'Comma' },
    'KC_DOT': { label: '.', char: '.', eventCode: 'Period' },
    'KC_SLASH': { label: '/', char: '/', eventCode: 'Slash' },
    'KC_SLSH': { label: '/', char: '/', eventCode: 'Slash' },

    // ── Whitespace / Editing ──
    'KC_ENTER': { label: 'Enter', char: '\n', eventCode: 'Enter' },
    'KC_ENT': { label: 'Enter', char: '\n', eventCode: 'Enter' },
    'KC_ESCAPE': { label: 'Esc', eventCode: 'Escape' },
    'KC_ESC': { label: 'Esc', eventCode: 'Escape' },
    'KC_BSPACE': { label: 'Bksp', eventCode: 'Backspace' },
    'KC_BSPC': { label: 'Bksp', eventCode: 'Backspace' },
    'KC_TAB': { label: 'Tab', char: '\t', eventCode: 'Tab' },
    'KC_SPACE': { label: 'Space', char: ' ', eventCode: 'Space' },
    'KC_SPC': { label: 'Space', char: ' ', eventCode: 'Space' },
    'KC_DELETE': { label: 'Del', eventCode: 'Delete' },
    'KC_DEL': { label: 'Del', eventCode: 'Delete' },

    // ── Modifiers ──
    'KC_LSHIFT': { label: 'LShift', isModifier: true, eventCode: 'ShiftLeft' },
    'KC_LSFT': { label: 'LShift', isModifier: true, eventCode: 'ShiftLeft' },
    'KC_RSHIFT': { label: 'RShift', isModifier: true, eventCode: 'ShiftRight' },
    'KC_RSFT': { label: 'RShift', isModifier: true, eventCode: 'ShiftRight' },
    'KC_LCTRL': { label: 'LCtrl', isModifier: true, eventCode: 'ControlLeft' },
    'KC_LCTL': { label: 'LCtrl', isModifier: true, eventCode: 'ControlLeft' },
    'KC_RCTRL': { label: 'RCtrl', isModifier: true, eventCode: 'ControlRight' },
    'KC_RCTL': { label: 'RCtrl', isModifier: true, eventCode: 'ControlRight' },
    'KC_LALT': { label: 'LAlt', isModifier: true, eventCode: 'AltLeft' },
    'KC_RALT': { label: 'RAlt', isModifier: true, eventCode: 'AltRight' },
    'KC_LGUI': { label: 'LGui', isModifier: true, eventCode: 'MetaLeft' },
    'KC_RGUI': { label: 'RGui', isModifier: true, eventCode: 'MetaRight' },

    // ── Navigation ──
    'KC_LEFT': { label: '←', isNav: true, eventCode: 'ArrowLeft' },
    'KC_DOWN': { label: '↓', isNav: true, eventCode: 'ArrowDown' },
    'KC_UP': { label: '↑', isNav: true, eventCode: 'ArrowUp' },
    'KC_RIGHT': { label: '→', isNav: true, eventCode: 'ArrowRight' },
    'KC_RGHT': { label: '→', isNav: true, eventCode: 'ArrowRight' },
    'KC_HOME': { label: 'Home', isNav: true, eventCode: 'Home' },
    'KC_END': { label: 'End', isNav: true, eventCode: 'End' },
    'KC_PGUP': { label: 'PgUp', isNav: true, eventCode: 'PageUp' },
    'KC_PGDN': { label: 'PgDn', isNav: true, eventCode: 'PageDown' },

    // ── Function Keys ──
    'KC_F1': { label: 'F1', eventCode: 'F1' },
    'KC_F2': { label: 'F2', eventCode: 'F2' },
    'KC_F3': { label: 'F3', eventCode: 'F3' },
    'KC_F4': { label: 'F4', eventCode: 'F4' },
    'KC_F5': { label: 'F5', eventCode: 'F5' },
    'KC_F6': { label: 'F6', eventCode: 'F6' },
    'KC_F7': { label: 'F7', eventCode: 'F7' },
    'KC_F8': { label: 'F8', eventCode: 'F8' },
    'KC_F9': { label: 'F9', eventCode: 'F9' },
    'KC_F10': { label: 'F10', eventCode: 'F10' },
    'KC_F11': { label: 'F11', eventCode: 'F11' },
    'KC_F12': { label: 'F12', eventCode: 'F12' },

    // ── Media ──
    'KC_MPLY': { label: '⏯', isMedia: true },
    'KC_MPRV': { label: '⏮', isMedia: true },
    'KC_MNXT': { label: '⏭', isMedia: true },
    'KC_VOLU': { label: 'Vol+', isMedia: true },
    'KC_VOLD': { label: 'Vol-', isMedia: true },
    'KC_MUTE': { label: 'Mute', isMedia: true },
    'KC_BRIU': { label: 'Bri+', isMedia: true },
    'KC_BRID': { label: 'Bri-', isMedia: true },

    // ── Mouse ──
    'KC_MS_UP': { label: 'M↑', isMouse: true },
    'KC_MS_DOWN': { label: 'M↓', isMouse: true },
    'KC_MS_LEFT': { label: 'M←', isMouse: true },
    'KC_MS_RIGHT': { label: 'M→', isMouse: true },
    'KC_WH_U': { label: 'Scr↑', isMouse: true },
    'KC_WH_D': { label: 'Scr↓', isMouse: true },
    'KC_WH_L': { label: 'Scr←', isMouse: true },
    'KC_WH_R': { label: 'Scr→', isMouse: true },
    'KC_BTN1': { label: 'MsL', isMouse: true },
    'KC_BTN2': { label: 'MsR', isMouse: true },
    'KC_BTN3': { label: 'MsM', isMouse: true },

    // ── Special ──
    'KC_APPLICATION': { label: 'Menu', eventCode: 'ContextMenu' },
    'KC_APP': { label: 'Menu', eventCode: 'ContextMenu' },
    'KC_TRNS': { label: '▽' },
    'KC_NO': { label: '' },
};

// ─── Modifier Name Map ──────────────────────────────────────────────────
const MOD_NAMES: Record<string, string> = {
    'LGUI': 'LGui',
    'LALT': 'LAlt',
    'LCTL': 'LCtl',
    'LSFT': 'LSft',
    'RGUI': 'RGui',
    'RALT': 'RAlt',
    'RCTL': 'RCtl',
    'RSFT': 'RSft',
};

const MOD_SHORT: Record<string, string> = {
    'LGUI': 'G',
    'LALT': 'A',
    'LCTL': 'C',
    'LSFT': 'S',
    'RGUI': 'G',
    'RALT': 'A',
    'RCTL': 'C',
    'RSFT': 'S',
};

// ─── Layer Names ────────────────────────────────────────────────────────
const LAYER_NAMES: Record<number, string> = {
    0: 'Base',
    1: 'Nav',
    2: 'Sym',
    3: 'Num',
    4: 'Fun',
    5: 'Mouse',
    6: 'Gaming',
    7: 'Extra',
};

// ─── Parse a single QMK keycode string ──────────────────────────────────
function parseKeycode(raw: string | number): KeyBinding {
    // Handle -1 (no physical key)
    if (raw === -1 || raw === '-1') {
        return { label: '', code: [], rawCode: String(raw) };
    }

    const rawStr = String(raw);

    // 1. Mod-Tap: LGUI_T(KC_A), RSFT_T(KC_H), etc.
    const modTapMatch = rawStr.match(/^([LR](?:GUI|ALT|CTL|SFT))_T\((.+)\)$/);
    if (modTapMatch) {
        const modName = modTapMatch[1];
        const innerCode = modTapMatch[2];
        const innerInfo = QMK[innerCode];
        const tapLabel = innerInfo?.label ?? innerCode;
        const tapChar = innerInfo?.char;
        const eventCode = innerInfo?.eventCode;

        return {
            label: tapLabel,
            subLabel: `${MOD_SHORT[modName]}_T`,
            char: tapChar,
            code: eventCode ? [eventCode] : [],
            holdAction: { type: 'modifier', modifier: MOD_NAMES[modName] },
            rawCode: rawStr,
        };
    }

    // 2. Layer-Tap: LT1(KC_SPACE), LT2(KC_TAB), etc.
    const ltMatch = rawStr.match(/^LT(\d+)\((.+)\)$/);
    if (ltMatch) {
        const layerNum = parseInt(ltMatch[1]);
        const innerCode = ltMatch[2];
        const innerInfo = QMK[innerCode];
        const tapLabel = innerInfo?.label ?? innerCode;
        const tapChar = innerInfo?.char;
        const eventCode = innerInfo?.eventCode;

        return {
            label: tapLabel,
            subLabel: `LT ${layerNum}`,
            char: tapChar,
            code: eventCode ? [eventCode] : [],
            holdAction: { type: 'layer', layer: layerNum },
            rawCode: rawStr,
        };
    }

    // 3. Momentary Layer: MO(6), MO(7)
    const moMatch = rawStr.match(/^MO\((\d+)\)$/);
    if (moMatch) {
        const layerNum = parseInt(moMatch[1]);
        return {
            label: `MO(${layerNum})`,
            subLabel: LAYER_NAMES[layerNum] ?? `L${layerNum}`,
            code: [],
            holdAction: { type: 'layer', layer: layerNum },
            rawCode: rawStr,
        };
    }

    // 4. Modifier + Key combo: LALT(KC_TAB), LCTL(KC_Z), etc.
    const modKeyMatch = rawStr.match(/^([LR](?:GUI|ALT|CTL|SFT))\((.+)\)$/);
    if (modKeyMatch) {
        const modName = modKeyMatch[1];
        const innerCode = modKeyMatch[2];
        const innerInfo = QMK[innerCode];
        const keyLabel = innerInfo?.label ?? innerCode.replace('KC_', '');

        return {
            label: `${MOD_SHORT[modName]}+${keyLabel}`,
            code: [],
            rawCode: rawStr,
        };
    }

    // 5. Transparent
    if (rawStr === 'KC_TRNS') {
        return {
            label: '▽',
            code: [],
            isTransparent: true,
            rawCode: rawStr,
        };
    }

    // 6. Simple keycode: KC_Q, KC_EXLM, etc.
    const info = QMK[rawStr];
    if (info) {
        return {
            label: info.label,
            char: info.char,
            code: info.eventCode ? [info.eventCode] : [],
            rawCode: rawStr,
        };
    }

    // 7. Unknown keycode
    return {
        label: rawStr.replace('KC_', ''),
        code: [],
        rawCode: rawStr,
    };
}

// ─── Resolve transparent keys through layer stack ───────────────────────
export function resolveBinding(
    layers: Layer[],
    layerIndex: number,
    keyId: string
): KeyBinding {
    for (let i = layerIndex; i >= 0; i--) {
        const binding = layers[i].bindings[keyId];
        if (binding && !binding.isTransparent) {
            return binding;
        }
    }
    // Fallback: return empty binding
    return { label: '', code: [], rawCode: 'KC_NO' };
}

// ─── Parse the entire Vial layout into Layer[] ──────────────────────────
export function parseVialLayout(vialLayout: (string | number)[][][]): Layer[] {
    return vialLayout.map((layerData, layerIndex) => {
        const bindings: Record<string, KeyBinding> = {};

        layerData.forEach((row, rowIndex) => {
            row.forEach((keycode, colIndex) => {
                const keyId = VIAL_MATRIX_MAP[rowIndex]?.[colIndex];
                if (keyId === null || keyId === undefined) return;

                const binding = parseKeycode(keycode);
                bindings[keyId] = binding;
            });
        });

        return {
            id: `layer-${layerIndex}`,
            name: LAYER_NAMES[layerIndex] ?? `Layer ${layerIndex}`,
            bindings,
        };
    });
}

// ─── Build a character → layer+key mapping ──────────────────────────────
// For each printable character, find which layer + key produces it.
// Prefers the base layer (lower index) when a char appears on multiple layers.
export function buildCharMap(layers: Layer[]): Map<string, CharLayerMapping> {
    const charMap = new Map<string, CharLayerMapping>();

    // Iterate from highest layer to lowest so lower layers override
    for (let i = layers.length - 1; i >= 0; i--) {
        const layer = layers[i];
        for (const [keyId, binding] of Object.entries(layer.bindings)) {
            if (binding.isTransparent) {
                // Resolve transparent to get the actual char
                const resolved = resolveBinding(layers, i, keyId);
                if (resolved.char) {
                    charMap.set(resolved.char, {
                        char: resolved.char,
                        layerIndex: i,
                        keyId,
                        layerName: layer.name,
                    });
                }
            } else if (binding.char) {
                charMap.set(binding.char, {
                    char: binding.char,
                    layerIndex: i,
                    keyId,
                    layerName: layer.name,
                });
            }
        }
    }

    // Also add uppercase letters mapped to base layer (shift + key)
    for (const [keyId, binding] of Object.entries(layers[0].bindings)) {
        if (binding.char && /^[a-z]$/.test(binding.char)) {
            const upper = binding.char.toUpperCase();
            if (!charMap.has(upper)) {
                charMap.set(upper, {
                    char: upper,
                    layerIndex: 0,
                    keyId,
                    layerName: layers[0].name + ' (Shift)',
                });
            }
        }
    }

    return charMap;
}

// ─── Parse a full Vial .vil JSON into a Layout ─────────────────────────
export function parseVialConfig(vilJson: { layout: (string | number)[][][] }): Layout {
    const layers = parseVialLayout(vilJson.layout);

    return {
        id: 'vial-import',
        name: 'Vial Layout',
        description: `${layers.length}-layer layout imported from Vial config`,
        layers,
    };
}
