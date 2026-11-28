---
inclusion: always
---

# Structure

## Where things live

| Path | What it holds |
|---|---|
| `src/actions/game.ts` | Every server action. Each one checks the caller, phase, range and cooldowns before it writes. |
| `src/schemas/game-schemas.ts` | Collections and who can read them. Browsers cannot write game records. |
| `src/game/` | Rules shared by server and browser: `rules.ts`, `tasks.ts`, `landmarks.ts`, `bots.ts`, `prompting.ts`, `placement.ts`, `constants.ts`, `types.ts`. Plain functions with no network and no React. |
| `src/game/ui/GameScreen.tsx` | The game screen. Reads records through `src/game/useGame.ts` and calls actions through `src/game/api.ts`. |
| `src/game/game.css` | All game styles. Class names start with `si-`. |
| `src/game/scene/` | The three.js island. `IslandScene.ts` is one class that React hands data to. It never talks to the network. |
| `src/server/builder-agent.ts` | The AI builder, with a keyword fallback when the model is down. |
| `src/server/meeting-ai.ts` | AI players' meeting lines, replies and votes. |
| `SPEC.md`, `DESIGN-NOTES.md`, `docs/CODE-TOUR.md` | Rules, tradeoffs and a walkthrough of the code. |

## Architecture rules

- The browser draws and asks. The server decides. A browser never writes a game record directly.
- New game logic goes in `src/game/` as a pure function with a unit test beside it, named `<file>.test.ts`.
- New server behavior goes in `src/actions/game.ts` as an action that checks role, phase and range, with a simulated game test in `src/actions/game.sim.test.ts`.
- UI reads state and renders it. Keep decisions out of `GameScreen.tsx` by calling a pure function from `src/game/`.
- Do not change `src/game/scene/` for a UI feature.

## Tests

- Unit tests and simulated games run with `npm run validate`.
- Stress tests sit inside `describe.runIf(process.env.STRESS)` and stay there.
- A new pure function needs tests for its normal cases and its edges. Use property based tests where an input space is large.
