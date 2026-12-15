# Contributing to DreamDesk

Thank you for contributing to DreamDesk!

## Development Standards

- All frontend, backend, and Electron code must use strict TypeScript.
- Never disable `contextIsolation` or enable `nodeIntegration` in Electron `BrowserWindow` instances.
- Downloaded or imported widget packages must be validated against strict JSON schemas without executing untrusted scripts.
- Run `npm run lint`, `npm test`, and `npm run build` before opening a pull request.
