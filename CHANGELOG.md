# Changelog

All notable user-facing changes are recorded here. The project follows Semantic Versioning.

## Unreleased

### Added

- Project structure and documentation inspired by Atom Mission Lab
- Contributing guidelines with development setup
- Security reporting policy
- Code of conduct
- Knip dead-code check in `npm run check` and CI

### Fixed

- **MO-layer activation bug**: Layer switching was being detected via string matching
  (`startsWith('MO')`) instead of the structured `holdAction.activation` field.
  Now uses `activation: 'momentary'` for `MO(n)` and `activation: 'tap'` for
  `LT(n)(key)` - the keyboard correctly activates layers when holding the
  corresponding key.
- **TypingTutor input handling**: Improved handling of IME composition,
  auto-repeat, and OS shortcuts during exercises. Fixed WPM calculation to
  freeze at the final value when an exercise completes. Free mode now focuses
  the textarea immediately on selection.
- **Accessibility**: Added `aria-pressed` to category buttons and category
  selector buttons, added `role="status"` live region for completion
  announcement, and ensured proper blurring of mouse-clicked buttons during
  exercises.

### Changed

- `package-lock.json` is now tracked intentionally (it was listed in `.gitignore` while committed, which risked reproducible `npm ci` builds). Removed the ignore rule and de-duplicated entries.

### Security

- Initial release with MIT license
