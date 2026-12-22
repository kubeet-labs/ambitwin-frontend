# AGENTS.md

Read `../AGENTS.md` too, when it exists: the rules shared by backend, frontend and docs.

Vue 3 / Vite SPA. Commands, contracts and release: `README.md`. Architecture: `../docs/docs/architecture/frontend-architecture.qd` (private repo `kubeet-labs/ambitwin-docs`). Read its matching section before changing the 3D scene, the sensor editor or the design system: it holds measured performance traps the code does not show.

- **Layout:** every layer in `src/` splits by feature. Code two features share with no clear owner goes in `commons/`.
- **Logic that needs no `ref`** goes in `src/utils/<feature>/`, with its `.spec.ts` beside it. Components are covered by `e2e/`.
- **`contracts/`** is a copy: change it only with `npm run contracts:sync`. A new or changed shape starts in the backend's `schemas/`.
- **Colours:** Material 3 roles from `src/assets/main.css` (`bg-primary`, `text-on-surface-variant`), so a theme stays one CSS block.
- **Commits:** Conventional Commits; Release Please reads them.
