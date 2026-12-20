# Ambitwin frontend

Web app of Ambitwin: the 3D digital twin of a building, live occupancy and dashboards. Vue 3 and Vite.

The backend, its API and the docs live in [ambitwin-backend](https://github.com/kubeet-labs/ambitwin-backend).

Source-available, not open source: see [LICENSE](LICENSE) and [CONTRIBUTING](.github/CONTRIBUTING.md).

## Run it

Node version: `.node-version`.

```sh
npm ci
npm run dev          # http://localhost:5173
```

## Check it

| Command | Does |
|---|---|
| `npm run lint` | ESLint |
| `npm run type-check` | `vue-tsc` |
| `npm run test:unit` | Vitest, pure logic in `src/utils/**` |
| `npm run test:e2e` | Playwright, backend stubbed (`npx playwright install chromium` once) |

## Contracts

`contracts/` holds the backend's public fixtures at one `schemas-v*` release (`contracts/VERSION`). Unit tests check the app reads them.

```sh
npm run contracts:sync -- 0.2.0   # copy schemas-v0.2.0 from the backend
```

A sync that changes a fixture shows up as a diff: fix the code until the tests pass, in the same PR.

## Release

- Conventional Commits on `master`. Release Please keeps a release PR open; merging it tags `vX.Y.Z`.
- The tag publishes `ghcr.io/kubeet-labs/ambitwin-frontend:X.Y.Z` and `:latest`, after a Trivy scan (OS packages, HIGH and CRITICAL).
- The backend pins the version it runs by hand.
