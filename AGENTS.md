# AGENTS.md

Vue 3 / Vite SPA. Commands, contracts and release: `README.md`.

- **Logic that needs no `ref`** goes in `src/utils/<feature>/`, with its `.spec.ts` beside it. Components are covered by `e2e/`.
- **`contracts/`** is a copy: change it only with `npm run contracts:sync`. A new or changed shape starts in the backend's [schemas/](https://github.com/kubeet-labs/ambitwin-backend/tree/master/schemas).
- **Colours:** Material 3 roles from `src/assets/main.css` (`bg-primary`, `text-on-surface-variant`), so a theme stays one CSS block.
- **Commits:** Conventional Commits; Release Please reads them.
