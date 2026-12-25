# W-Corne Visualizer

[![CI](https://github.com/patbaumgartner/w-corne-visualizer/actions/workflows/ci.yml/badge.svg)](https://github.com/patbaumgartner/w-corne-visualizer/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/patbaumgartner/w-corne-visualizer/actions/workflows/deploy.yml/badge.svg)](https://github.com/patbaumgartner/w-corne-visualizer/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)

**[▶ Live demo](https://patbaumgartner.github.io/w-corne-visualizer/)**

A browser-based visualizer for the **W-Corne split keyboard** layout. See your QMK/Vial layout rendered as a physical keyboard with live key highlighting as you type.

## Features

- **Visual layout** — Render a split Corne (W-Corne) keyboard with proper key positions and rotations
- **Live highlighting** — See which keys are pressed in real-time as you type on your physical or virtual keyboard
- **Layer switching** — Click layer tabs to switch between your keyboard's layers (Base, Nav, Sym, Num, etc.)
- **Typing tutor** — Practice typing with guided exercises that highlight the next key to press
- **Vial/QMK import** — Automatically parse your keyboard's Vial configuration to display your actual keybindings
- **Transparent key support** — Properly resolves transparent (`KC_TRNS`) keys through the layer stack

## Getting started

Requires Node.js 22 or 24 and npm. With `nvm`, run `nvm use` to select the repository's Node 22 baseline.

```bash
npm ci
npm run dev            # start the visualizer at http://localhost:5173
```

Other scripts:

```bash
npm run build          # typecheck + production build
npm test               # run the unit tests
npm run test:coverage  # tests with a 100% coverage gate
npm run check          # typecheck + lint + knip + format + coverage + build
```

## How it works

1. The visualizer loads the bundled Vial keymap from `src/data/defaultLayouts.ts`
2. The physical layout (Corne 4×12 matrix) is rendered with proper stagger and thumb cluster positions
3. As you type, the matching key on the virtual keyboard is highlighted
4. Layer-switching keys (LT, MO) dynamically update which layer is active

### Supported keycodes

- **Letters**: A-Z
- **Digits**: 0-9
- **Symbols**: `!@#$%^&*()_+-=[]{}|;:'",.<>?/`
- **Navigation**: arrows, Home, End, PageUp, PageDown, Tab, Enter, Esc
- **Modifiers**: Shift, Ctrl, Alt, GUI (Super/Windows)
- **Media**: Play/Pause, Volume, Brightness
- **Mouse keys**: Cursor movement, scroll wheel, mouse buttons

### Layer switching behavior

- **LT (Layer-Tap)**: Hold for layer activation, tap for the keycode
- **MO (Momentary Layer)**: Hold to activate the layer
- **Transparent (`KC_TRNS`)**: Resolves to the first non-transparent key in a lower layer

## Project structure

```text
src/
  App.tsx                        main app shell with keyboard + tutor
  main.tsx                       React entry point
  index.css                      global styles
  components/
    Keyboard.tsx                 Corne keyboard visualization + layer tabs
    Key.tsx                      individual keycap component
    TypingTutor.tsx              typing exercises & stats
  hooks/
    useKeyboardState.ts          keyboard state + layer logic
  data/
    defaultLayouts.ts            bundled Vial keymap + character map
    physicalLayout.ts            Corne physical key positions
    vialParser.ts                QMK keycode parsing & resolution
  types/
    index.ts                     TypeScript type definitions
public/config/                   sample Vial .vil configuration files
tests/                           unit tests (100% coverage on logic modules)
```

## Tech stack

- **Vite + React + TypeScript**
- **Vitest** for unit tests

## Development workflow

1. Plan your change (look at existing patterns)
2. Write code with type safety and accessibility in mind
3. Add/update unit tests as needed
4. Run `npm run check` to verify everything passes

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup and expectations.

Before opening a pull request:

```bash
npm run check
```

## License

[MIT](LICENSE) © Patrick Baumgartner

## Attribution

This project is inspired by [Atom Mission Lab](https://github.com/patbaumgartner/potensic-atom-mission-lab) for its project structure, testing practices, and open source documentation.
