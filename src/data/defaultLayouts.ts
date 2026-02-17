import { parseVialConfig, buildCharMap } from './vialParser';
import type { Layout, CharLayerMapping } from '../types';

// ─── Vial layout data from the .vil config ──────────────────────────────
// This is the `layout` key extracted from the Vial config file.
// 8 layers × 4 rows × 12 columns (4×12 Corne matrix)
const VIAL_LAYOUT: (string | number)[][][] = [
    // ── Layer 0: Base (QWERTY + Home-Row Mods) ──
    [
        ["KC_ESC", "KC_Q", "KC_W", "KC_E", "KC_R", "KC_T", "MO(6)", "KC_Z", "KC_U", "KC_I", "KC_O", "KC_P"],
        ["KC_TAB", "LGUI_T(KC_A)", "LALT_T(KC_S)", "LCTL_T(KC_D)", "LSFT_T(KC_F)", "KC_G", "MO(7)", "RSFT_T(KC_H)", "RCTL_T(KC_J)", "RALT_T(KC_K)", "RGUI_T(KC_L)", "KC_QUOTE"],
        ["KC_LSFT", "KC_Z", "KC_X", "KC_C", "KC_V", "KC_B", -1, "KC_N", "KC_M", "KC_COMMA", "KC_DOT", "KC_SLASH"],
        ["KC_LCTL", "KC_TAB", -1, "KC_ESC", "LT1(KC_SPACE)", "LT2(KC_TAB)", "LT3(KC_ENTER)", "LT4(KC_BSPACE)", "LT5(KC_DELETE)", "KC_APPLICATION", "KC_RGUI", "KC_RALT"]
    ],
    // ── Layer 1: Navigation ──
    [
        ["KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_HOME", "KC_PGUP", "KC_PGDN", "KC_END"],
        ["KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_LEFT", "KC_DOWN", "KC_UP", "KC_RGHT", "KC_TRNS"],
        ["KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", -1, "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS"],
        ["KC_TRNS", "KC_TRNS", -1, "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS"]
    ],
    // ── Layer 2: Symbols ──
    [
        ["KC_TRNS", "KC_EXLM", "KC_AT", "KC_HASH", "KC_DLR", "KC_PERC", "KC_TRNS", "KC_CIRC", "KC_AMPR", "KC_ASTR", "KC_LPRN", "KC_RPRN"],
        ["KC_TRNS", "KC_GRV", "KC_TILD", "KC_MINS", "KC_EQL", "KC_PLUS", "KC_TRNS", "KC_LBRC", "KC_RBRC", "KC_LCBR", "KC_RCBR", "KC_PIPE"],
        ["KC_TRNS", "KC_UNDS", "KC_SCLN", "KC_COLN", "KC_DQUO", "KC_QUOT", -1, "KC_LT", "KC_GT", "KC_SLSH", "KC_BSLS", "KC_QUES"],
        ["KC_TRNS", "KC_TRNS", -1, "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS"]
    ],
    // ── Layer 3: Numbers ──
    [
        ["KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_0", "KC_7", "KC_8", "KC_9", "KC_MINS"],
        ["KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_PLUS", "KC_4", "KC_5", "KC_6", "KC_PLUS"],
        ["KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", -1, "KC_TRNS", "KC_1", "KC_2", "KC_3", "KC_ASTR"],
        ["KC_TRNS", "KC_TRNS", -1, "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_COMM", "KC_DOT", "KC_SLSH"]
    ],
    // ── Layer 4: Function / Media ──
    [
        ["KC_MPLY", "KC_VOLU", "KC_BRIU", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_F7", "KC_F8", "KC_F9", "KC_F10"],
        ["KC_MPRV", "KC_VOLD", "KC_BRID", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_F4", "KC_F5", "KC_F6", "KC_F11"],
        ["KC_MNXT", "KC_MUTE", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", -1, "KC_TRNS", "KC_F1", "KC_F2", "KC_F3", "KC_F12"],
        ["KC_TRNS", "KC_TRNS", -1, "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS"]
    ],
    // ── Layer 5: Mouse ──
    [
        ["KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_MS_UP", "KC_TRNS", "KC_BTN3"],
        ["KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_MS_LEFT", "KC_MS_DOWN", "KC_TRNS", "KC_MS_RIGHT", "KC_BTN1"],
        ["KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", -1, "KC_WH_L", "KC_WH_D", "KC_WH_U", "KC_WH_R", "KC_BTN2"],
        ["KC_TRNS", "KC_TRNS", -1, "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS"]
    ],
    // ── Layer 6: Gaming (No Home-Row Mods) ──
    [
        ["KC_ESC", "KC_Q", "KC_W", "KC_E", "KC_R", "KC_T", "MO(6)", "KC_Z", "KC_U", "KC_I", "KC_O", "KC_P"],
        ["KC_TAB", "KC_A", "KC_S", "KC_D", "KC_F", "KC_G", "MO(7)", "KC_H", "KC_J", "KC_K", "KC_L", "KC_QUOTE"],
        ["KC_LSFT", "KC_Z", "KC_X", "KC_C", "KC_V", "KC_B", -1, "KC_N", "KC_M", "KC_COMMA", "KC_DOT", "KC_SLASH"],
        ["KC_LCTL", "KC_TAB", -1, "KC_ESC", "KC_SPACE", "KC_TAB", "KC_ENTER", "KC_BSPACE", "KC_DELETE", "KC_APPLICATION", "KC_RGUI", "KC_RALT"]
    ],
    // ── Layer 7: Extra (Shortcuts) ──
    [
        ["KC_TRNS", "LALT(KC_TAB)", "LGUI(KC_TAB)", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_HOME", "KC_TRNS", "KC_TRNS", "KC_END"],
        ["KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "LCTL(KC_LEFT)", "KC_TRNS", "KC_TRNS", "LCTL(KC_RGHT)", "KC_TRNS"],
        ["KC_TRNS", "LCTL(KC_Z)", "LCTL(KC_X)", "LCTL(KC_C)", "LCTL(KC_V)", "LCTL(KC_Y)", -1, "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS"],
        ["KC_TRNS", "KC_TRNS", -1, "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS", "KC_TRNS"]
    ],
];

// Parse the Vial layout into our app's Layout format
const parsedLayout = parseVialConfig({ layout: VIAL_LAYOUT });

// Build the character → layer mapping for typing exercises
export const charLayerMap: Map<string, CharLayerMapping> = buildCharMap(parsedLayout.layers);

export const defaultLayouts: Layout[] = [parsedLayout];
