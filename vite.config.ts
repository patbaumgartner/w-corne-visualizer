import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // On GitHub Pages the app is served from a repo subpath; the deploy workflow
  // sets VITE_BASE. Local dev/build stay at the root.
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  test: {
    globals: true,
    // Hook tests that use renderHook need jsdom; they declare it per-file via
    // @vitest-environment jsdom. All other tests run in node.
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/**'],
      // UI-integration files are validated by browser E2E, not unit tests:
      // the React shell, keyboard visualization, typing tutor, and entry point
      // require a live DOM and are excluded here.
      exclude: [
        'src/main.tsx',
        'src/App.tsx',
        'src/components/Keyboard.tsx',
        'src/components/Key.tsx',
        'src/components/TypingTutor.tsx',
      ],
      thresholds: {
        statements: 100,
        functions: 100,
        lines: 100,
        branches: 100,
      },
    },
  },
});
