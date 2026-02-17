# Contributing

Issues and pull requests are welcome. Follow the principles of clean code, accessibility, and user experience.

## Setup

Prerequisites: Node.js 22 or 24 and npm.

```bash
git clone https://github.com/patbaumgartner/w-corne-visualizer.git
cd w-corne-visualizer
npm ci
npm run dev
```

The visualizer is available at <http://localhost:5173>.

## Before opening a pull request

```bash
npm run check
```

`npm run check` runs type checking, linting, formatting, tests with the 100% logic-coverage gate, and the production build.

## Development guidelines

- Add behavioural tests for new logic and failure modes
- Keep user-controlled files and network responses bounded and validated
- Preserve workspace/project migration paths when changing persisted fields
- For UI changes, verify desktop and mobile layouts and check the browser console
- Use Conventional Commit subjects where practical, for example `fix: resolve transparent key in layer 5`
- Prefer descriptive function and variable names over comments

## Pull requests

Explain the user problem, the chosen trade-off, and how the change was tested. Do not include private keymaps, captured typing logs, credentials, or other generated artefacts.

By contributing, you agree that your contribution is licensed under the repository's [MIT License](LICENSE).
