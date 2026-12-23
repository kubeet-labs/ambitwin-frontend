# ambitwin-frontend

The Ambitwin web app: Vue 3, Vite, TypeScript, Three.js. The services it calls are in [ambitwin-backend](https://github.com/kubeet-labs/ambitwin-backend).

- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Run a backend](#run-a-backend)
- [Configuration](#configuration)
- [Commands](#commands)
- [Contracts](#contracts)
- [Docker image](#docker-image)
- [Repository layout](#repository-layout)
- [Release](#release)
- [Troubleshooting](#troubleshooting)

## Requirements

- Node, at the major version in `.node-version`.
- For a real backend: Docker with Compose, [mise](https://mise.jdx.dev) and [just](https://just.systems).

## Quick start

```sh
git clone https://github.com/kubeet-labs/ambitwin-frontend.git
cd ambitwin-frontend
npm ci
echo 'VITE_SERVER_URL=http://localhost' > .env.local   # where the backend answers
npm run dev                                            # http://localhost:5173
```

The home page works without a backend. Everything after login needs one.

## Run a backend

**A published release**, no build and no second clone:

```sh
npm run stack:backend -- 0.3.5-alpha   # gateway on http://localhost
npm run stack:backend:down             # stop it
```

- Versions are the backend releases `vX.Y.Z`, from `0.3.4-alpha`.
- Extra flags go after the version: `--no-agent`, `--no-simulators`, `--dry-run`.
- It is checked out into `.backend/`, ignored by git. Its `.env` is made once and kept, so the databases survive a change of version.

**Your own backend code**: run `just stack dev` in a clone of [ambitwin-backend](https://github.com/kubeet-labs/ambitwin-backend#quick-start). It answers on the same address.

Then open http://localhost:5173, click **Login**, then **Register**.

## Configuration

Set these in `.env.local`, which git ignores, or in the environment. Vite reads them when it starts or builds: a change needs a restart, or a new build.

| Variable | Default | Meaning |
|---|---|---|
| `VITE_SERVER_URL` | empty: same address as the page | Address of the backend the browser calls, live updates included |
| `VITE_KEYCLOAK_URL` | `http://localhost:8090` | Keycloak, for "Continue with Google" |
| `VITE_KEYCLOAK_REALM` | `ambitwin` | Its realm |
| `VITE_API_TARGET` | `http://localhost` | Where the dev server's own proxy sends calls when `VITE_SERVER_URL` is empty. It covers only `/twin`, `/agent`, `/gateway`, `/tenancy` and `/socket.io` |

Everything named `VITE_*` ends up in the browser: never put a secret there.

## Commands

| Command | Does |
|---|---|
| `npm run dev` | Dev server with hot reload, on port 5173 |
| `npm run build` | Type check, then production build into `dist/` |
| `npm run preview` | Serves `dist/` on port 4173 |
| `npm run lint`, `npm run lint:fix` | ESLint, and its automatic fixes |
| `npm run format` | Prettier on `src/` |
| `npm run type-check` | `vue-tsc` |
| `npm run test:unit` | Vitest: the logic in `src/`, no browser |
| `npm run test:coverage` | The same, with coverage |
| `npm run test:e2e` | Playwright, with the backend stubbed. Once before: `npx playwright install chromium` |
| `npm run contracts:sync -- <version>` | Copies the backend's fixtures into `contracts/` |
| `npm run stack:backend -- <version>` | Starts a released backend |
| `npm run stack:backend:down` | Stops it |

One test: `npm run test:unit -- src/utils/dashboard`, or `npm run test:e2e -- e2e/sensors.spec.ts`.

## Contracts

`contracts/` holds the backend's public fixtures, copied at one `schemas-v*` release (`contracts/VERSION`). Unit tests check that the app reads them. Never edit them by hand:

```sh
npm run contracts:sync -- 0.2.0   # copy schemas-v0.2.0 from the backend
```

A changed fixture shows up as a diff: fix the code until the tests pass, in the same PR.

## Docker image

```sh
docker build -t ambitwin-frontend .
docker run --rm -p 8080:8080 ambitwin-frontend   # http://localhost:8080
```

nginx serves the built files. The image calls the backend at its own address, so put both behind one host, as the backend's gateway does, or build with `--build-arg VITE_SERVER_URL=...` and `--build-arg VITE_KEYCLOAK_URL=...`.

## Repository layout

| Path | Contains |
|---|---|
| `src/views/`, `src/components/` | Pages, and the pieces they are made of |
| `src/composables/`, `src/stores/`, `src/services/` | State, backend calls, live socket |
| `src/utils/` | Plain logic, each file with its `.spec.ts` beside it |
| `src/i18n.ts` | Every text, in English and Italian |
| `e2e/` | Playwright tests |
| `contracts/` | Backend fixtures |
| `scripts/` | What `contracts:sync` and `stack:backend` run |

## Release

1. Merge Conventional Commits into `master`. Release Please keeps a release PR open.
2. Merging that PR tags `vX.Y.Z`.
3. The tag publishes `ghcr.io/kubeet-labs/ambitwin-frontend:X.Y.Z` and `:latest`, after a vulnerability scan.
4. The backend pins the version it runs by hand, in its `docker-compose.yml`.

## Troubleshooting

| You see | Do |
|---|---|
| "Offline" on the dashboard, or empty pages after login | Set `VITE_SERVER_URL=http://localhost` in `.env.local` and restart `npm run dev` |
| `502` from the backend | A service is still starting: `cd .backend && just stack logs <service>` |
| Playwright cannot find a browser | `npx playwright install chromium` |

## License

Source-available, not open source: see [LICENSE](LICENSE).
