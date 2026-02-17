import type { KeyPosition } from '../types';

// ─── Physical Layout for 4×12 Corne (46 keys) ─────────────────────────
// Matches the VIAL_MATRIX_MAP in vialParser.ts

const keys: KeyPosition[] = [];

// Column stagger offsets (y-offset per column)
// Left Hand: Col 0 = pinky (outermost), Col 5 = inner
const leftColStagger = [0.4, 0.2, 0.0, 0.1, 0.2, 0.3];
// Right Hand: Col 0 = inner, Col 5 = pinky (outermost)
const rightColStagger = [0.3, 0.2, 0.1, 0.0, 0.2, 0.4];

// Gap between left and right halves
const rightStart = 7.5;

// ─── LEFT HAND: Main 3×6 Grid ───────────────────────────────────────────
for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
        keys.push({
            id: `L_R${r}_C${c}`,
            x: c,
            y: r + leftColStagger[c],
            hand: 'left',
        });
    }
}

// ─── LEFT HAND: Extra keys (Outer Column 6) ─────────────────────────────
// L_R3_C0 (LCtrl) -> Row 0, Col 6
keys.push({
    id: 'L_R3_C0',
    x: 6,
    y: 0 + 0.4, // Matches pinky stagger roughly
    hand: 'left',
});
// L_R3_C1 (Tab) -> Row 1, Col 6
keys.push({
    id: 'L_R3_C1',
    x: 6,
    y: 1 + 0.3, // Slightly less stagger than row 0
    hand: 'left',
});

// ─── LEFT HAND: Thumb Cluster ────────────────────────────────────────────
const leftThumbs = [
    { id: 'L_T1', x: 3.0, y: 3.75, r: -15 },   // Outer
    { id: 'L_T2', x: 4.05, y: 3.9, r: -5 },    // Middle
    { id: 'L_T3', x: 5.1, y: 3.8, r: 10 },     // Inner
];
leftThumbs.forEach(t => {
    keys.push({ id: t.id, x: t.x, y: t.y, hand: 'left', rotation: t.r });
});

// ─── RIGHT HAND: Main Grid ──────────────────────────────────────────────
// Rows 0-1: 6 keys each (Col 0 = inner column)
for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 6; c++) {
        keys.push({
            id: `R_R${r}_C${c}`,
            x: rightStart + c,
            y: r + rightColStagger[c],
            hand: 'right',
        });
    }
}
// Row 2: Only 5 keys (no inner column, C1-C5)
for (let c = 1; c <= 5; c++) {
    keys.push({
        id: `R_R2_C${c}`,
        x: rightStart + c,
        y: 2 + rightColStagger[c],
        hand: 'right',
    });
}

// ─── RIGHT HAND: Thumb Cluster ──────────────────────────────────────────
const rightThumbs = [
    { id: 'R_T1', x: rightStart - 0.6, y: 3.8, r: -10 },   // Inner
    { id: 'R_T2', x: rightStart + 0.45, y: 3.9, r: 5 },    // Middle
    { id: 'R_T3', x: rightStart + 1.5, y: 3.75, r: 15 },   // Outer
];
rightThumbs.forEach(t => {
    keys.push({ id: t.id, x: t.x, y: t.y, hand: 'right', rotation: t.r });
});

// ─── RIGHT HAND: Extra keys (Outer Column 6) ────────────────────────────
// R_R3_C3 (Menu) -> Row 0, Col 6
keys.push({
    id: 'R_R3_C3',
    x: rightStart + 6,
    y: 0 + 0.5,
    hand: 'right',
});
// R_R3_C4 (RGui) -> Row 1, Col 6
keys.push({
    id: 'R_R3_C4',
    x: rightStart + 6,
    y: 1 + 0.4,
    hand: 'right',
});
// R_R3_C5 (RAlt) -> Row 2, Col 6
keys.push({
    id: 'R_R3_C5',
    x: rightStart + 6,
    y: 2 + 0.5,
    hand: 'right',
});

export const PHYSICAL_LAYOUT = keys;
