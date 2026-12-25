export interface KeyPosition {
  id: string;
  x: number; // grid x position
  y: number; // grid y position (includes stagger)
  w?: number; // width in units (default 1)
  h?: number; // height in units (default 1)
  rotation?: number; // rotation in degrees
  hand: 'left' | 'right';
  label?: string; // Optional physical label
}

export interface HoldAction {
  type: 'layer' | 'modifier';
  layer?: number; // For LT/MO
  /**
   * How a layer hold-action activates its target layer:
   * - `'momentary'` (QMK `MO(n)`): activates immediately on press, deactivates on release.
   * - `'tap'` (QMK `LT(n)(code)`): activates after a hold delay; a quick tap
   *   sends the inner keycode instead of switching layers.
   *
   * Logic must key off this field, never off display strings like `subLabel`.
   */
  activation?: 'momentary' | 'tap';
  modifier?: string; // For mod-tap: 'LGui', 'LAlt', 'LCtl', 'LSft', etc.
}

export interface KeyBinding {
  label: string;
  subLabel?: string; // Hold action label (e.g. "LGui", "L1")
  char?: string; // Printable character this key produces (for typing exercises)
  code: string[]; // List of JS event.code's that trigger this key
  holdAction?: HoldAction;
  isTransparent?: boolean;
  rawCode: string; // Original QMK keycode string
}

export interface Layer {
  id: string;
  name: string;
  bindings: Record<string, KeyBinding>; // map from KeyPosition.id to Binding
}

export interface Layout {
  id: string;
  name: string;
  description: string;
  layers: Layer[];
}

// Map from printable character to layer + key info
export interface CharLayerMapping {
  char: string;
  layerIndex: number;
  keyId: string;
  layerName: string;
}
