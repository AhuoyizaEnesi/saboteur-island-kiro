# Implementation Plan: Practice Ghost Guide

## Overview

Wire the already-implemented `ghostLine` pure function into the game HUD. Two files need changes: add `.si-ghost-guide` CSS to `game.css`, update `GameScreen.tsx` to derive the two `GuideState` inputs, call `ghostLine`, and render the Ghost Guide in place of the walk-hint during Practice sessions.

## Tasks

- [x] 1. Pure logic and unit tests (already complete)
  - `src/game/guide.ts` exists with `ghostLine()` and `GuideState` (two fields: `hasMoved`, `distToNearestOpenTask`).
  - `src/game/guide.test.ts` exists with 6 passing vitest tests including a property-based exhaustive loop.
  - _Requirements: 2.1–2.8, 7.1–7.6_

- [x] 2. Add `.si-ghost-guide` CSS to `src/game/game.css`
  - `.si-ghost-guide` section added at the end of the file using `--glass`, `--cyan`, `--line`, `--ink` variables.
  - Mobile breakpoint hides the guide on screens 720 px and below.
  - _Requirements: 6.1–6.4_

- [x] 3. Wire Ghost Guide into `src/game/ui/GameScreen.tsx`
  - [x] 3.1 `ghostLine` imported from `'../guide'`.
  - [x] 3.2 `const [guideHidden, setGuideHidden] = useState(false)` added.
  - [x] 3.3 `distToNearestOpenTask` computed in `useMemo` over `myTasks` with `status === ''todo''`.
  - [x] 3.4 `guideLineText` derived inline: `null` when `!practice || guideHidden`, otherwise calls `ghostLine` with `hasMoved` and `distToNearestOpenTask`.
  - [x] 3.5 `si-walkhint` block replaced: practice mode shows the ghost guide card when `guideLineText !== null`; real games show the original walk-hint unchanged.
  - _Requirements: 1.1–1.3, 3.1–3.4, 4.1–4.4, 5.1–5.6_

- [x] 4. Checkpoint — validation passes
  - `npm run validate` exits 0: `tsc --noEmit` clean, all 89 vitest tests pass.

## Notes

- Task 1 is complete and must not be re-implemented.
- `Ghost` and `X` are already imported in `GameScreen.tsx` from `lucide-react`.
- `GuideState` has two fields only: `hasMoved` and `distToNearestOpenTask`. The fields `isOrderBoxOpen`, `didLastOrderMiss`, and `tasksLeft` were removed as unused on screen.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["2"] },
    { "id": 1, "tasks": ["3.1", "3.2"] },
    { "id": 2, "tasks": ["3.3"] },
    { "id": 3, "tasks": ["3.4"] },
    { "id": 4, "tasks": ["3.5"] },
    { "id": 5, "tasks": ["4"] }
  ]
}
```
