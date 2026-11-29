# Implementation Plan: Practice Ghost Guide

## Overview

Wire the already-implemented `ghostLine` pure function into the game HUD. Two files need changes: add `.si-ghost-guide` CSS to `game.css`, update `GameScreen.tsx` to derive the five `GuideState` inputs, call `ghostLine`, and render the Ghost Guide in place of the walk-hint during Practice sessions. A final validation step confirms the build and test suite pass.

## Tasks

- [x] 1. Pure logic and unit tests (already complete)
  - `src/game/guide.ts` exists with `ghostLine()` and `GuideState`.
  - `src/game/guide.test.ts` exists with 9 passing vitest tests.
  - _Requirements: 2.1–2.11, 7.1–7.8_

- [ ] 2. Add `.si-ghost-guide` CSS to `src/game/game.css`
  - Add a `/* ── Practice ghost guide ── */` section at the end of the file.
  - `.si-ghost-guide`: `position: absolute`, `left: 50%`, `bottom: 22px`, `transform: translateX(-50%)`, `z-index: 4`, `display: inline-flex`, `align-items: center`, `gap: 10px`, `font-size: 13px`, `color: var(--cyan)`, `background: var(--glass)`, `border: 1px solid rgba(124,247,255,0.28)`, `border-radius: 999px`, `padding: 7px 10px 7px 14px`, `backdrop-filter: blur(14px)`, `box-shadow: 0 0 24px rgba(124,247,255,0.12)`, `animation: si-in 0.4s ease both`, `pointer-events: auto`, `max-width: calc(100vw - 48px)`.
  - `.si-ghost-guide .si-ghost-icon`: `flex: none`, `opacity: 0.85`, `pointer-events: none`.
  - `.si-ghost-guide .si-ghost-text`: `flex: 1`, `line-height: 1.35`, `pointer-events: none`.
  - `.si-ghost-guide .si-ghost-dismiss`: small circular close button styled with `var(--cyan)` border and hover opacity transition; `pointer-events: auto`.
  - `@media (max-width: 720px)`: hide `.si-ghost-guide` to match `.si-walkhint` mobile behaviour.
  - _Requirements: 6.1–6.4_

- [ ] 3. Wire Ghost Guide into `src/game/ui/GameScreen.tsx`
  - [ ] 3.1 Import `ghostLine` from `'../guide'` (already imported; verify it is present).
  - [ ] 3.2 Add `useState`: `const [guideHidden, setGuideHidden] = useState(false)`.
  - [ ] 3.3 Add `useMemo` to compute `distToNearestOpenTask` and `tasksLeft` together:
    - If `!here || !practice` return `{ distToNearestOpenTask: Infinity, tasksLeft: 0 }`.
    - Build `openLandmarkIds` from `myTasks` where `status === 'todo'`.
    - Iterate `LANDMARKS`, compute Euclidean distance, track minimum.
    - Return `{ distToNearestOpenTask: best, tasksLeft: openLandmarkIds.size }`.
    - Dependencies: `[here, practice, myTasks]`.
    - _Requirements: 4.1, 4.2, 4.6_
  - [ ] 3.4 Derive `guideLineText` inline (no `useMemo`):
    - Return `null` when `!practice || guideHidden`.
    - Otherwise call `ghostLine({ hasMoved: Boolean(here && (Math.abs(here.x) > 0.5 || Math.abs(here.z) > 0.5)), distToNearestOpenTask, isOrderBoxOpen: Boolean(orderFor), didLastOrderMiss: Boolean(result && result.feedback.length > 0), tasksLeft })`.
    - _Requirements: 4.3–4.7_
  - [ ] 3.5 Replace the `si-walkhint` conditional block with the branching Ghost Guide render:
    - Outer condition: `{playing && me && !orderFor && ( ... )}`.
    - When `practice && guideLineText !== null`: render `<div className="si-ghost-guide" role="status" aria-live="polite">` containing `<Ghost size={16} className="si-ghost-icon" aria-hidden="true" />`, `<span className="si-ghost-text">{guideLineText}</span>`, and `<button className="si-ghost-dismiss" aria-label="Dismiss guide" onClick={() => setGuideHidden(true)}><X size={12} /></button>`.
    - When `!practice`: render the original `<div className="si-walkhint">` block unchanged.
    - When `practice && guideLineText === null`: render nothing.
    - _Requirements: 1.1–1.3, 3.1–3.4, 5.1–5.6_

- [ ] 4. Checkpoint — run validation
  - Run `npm run validate` (`tsc --noEmit && vitest run --passWithNoTests`).
  - Fix any type errors or test failures before moving on.
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP.
- Task 1 is already complete; it is listed for traceability only and must not be re-implemented.
- Each task references specific requirements for traceability.
- The `ghostLine` function and its tests in `guide.ts` / `guide.test.ts` are not modified by any task.
- `Ghost` and `X` are already imported in `GameScreen.tsx` from `lucide-react`; no new import is needed for them.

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
