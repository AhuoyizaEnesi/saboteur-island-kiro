---
inclusion: always
---

# Tech

## Stack

- TypeScript, React 19, Vite 8, three.js 0.160 for the 3D island.
- DeepSpace SDK 0.44.2 for sign in, live records, presence and server actions. The worker entry is `worker.ts`.
- Vercel AI SDK with a Claude Haiku model for the builder and for AI players' meeting lines.
- vitest 4 for unit tests and simulated games. Playwright specs live in `tests/` and are not part of `npm run validate`.
- Icons come from `lucide-react`.

## Commands

```sh
npm run validate      # tsc --noEmit, then vitest. Must pass before a task is done.
npm run lint          # eslint
npx deepspace dev start --port 5182   # local game, run by the developer
```

On Windows PowerShell, run the stress tests with `$env:STRESS=1; npm run test:unit`.

## Rules for the agent

- Run `npm run validate` after every code change and fix what fails before moving on.
- Never run `npx deepspace deploy`, `undeploy`, `push` or `auth`. The developer deploys by hand.
- Never edit `wrangler.toml`, `deepspace.migrations.json`, `.dev.vars` or anything under `.git`.
- This repo ships from GitHub. Ignore the DeepSpace cloud repo steps in `AGENTS.md`.
- Do not fetch the DeepSpace docs unless the task changes code that calls the SDK. Browser only UI work does not need them.
- Do not add a dependency unless the task cannot be done without it. Ask first. `fast-check` as a dev dependency is allowed for property based tests.
- Never put keys, tokens or passwords in code, tests or steering files.
- Keep changes small. Do not reformat or rename code the task does not touch.
