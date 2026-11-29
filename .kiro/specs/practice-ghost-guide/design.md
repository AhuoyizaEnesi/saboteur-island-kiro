# Design Document

## Overview

The Practice Ghost Guide is a small, dismissible hint overlay that appears only during Practice mode sessions of Saboteur Island. It sits at the bottom-centre of the game screen, renders a friendly Lucide `Ghost` icon, and shows the player exactly one short, slightly mischievous sentence telling them the next thing to do.

The feature has two parts:

1. **Pure logic** (`src/game/guide.ts`) — already implemented. A side-effect-free `ghostLine(state: GuideState): string | null` function that accepts a plain-data snapshot of player state and returns a hint string or `null`.
2. **Integration** — the work remaining. `GameScreen.tsx` must derive the five `GuideState` inputs from existing reactive state, call `ghostLine`, and render the `Ghost_Guide` component in place of the walk-hint during Practice play. The `.si-ghost-guide` CSS class must be added to `game.css`.

This design covers only the integration work. The `guide.ts` pure function and `guide.test.ts` test file already exist and are not modified.

---

## Architecture

The feature follows the existing HUD pattern: derived values are computed with `useMemo` inside `GameScreen`, passed directly to JSX, and styled with the game's existing CSS custom-property palette.

```mermaid
flowchart TD
    A[GameScreen reactive state\nhere, myTasks, orderFor, result, practice, guideHidden] --> B[useMemo: derive GuideState fields\ndistToNearestOpenTask\nhasMoved\nisOrderBoxOpen\ndidLastOrderMiss\ntasksLeft]
    B --> C{guideHidden\nor !practice?}
    C -->|yes| D[guideLineText = null]
    C -->|no| E[ghostLine GuideState]
    E --> D
    D --> F{Render branch}
    F -->|practice && guideLineText !== null| G[GhostGuide JSX\ndiv.si-ghost-guide]
    F -->|!practice| H[Walk-hint JSX\ndiv.si-walkhint]
    F -->|practice && guideLineText === null| I[render nothing]
    G --> J[Dismiss button\nsetGuideHidden true]
```

No new files are created. All changes land in two existing files: `GameScreen.tsx` and `game.css`.

---

## Components and Interfaces

### `guideHidden` state

A `useState<boolean>` added to `GameScreen`. Initialises to `false` on every mount (i.e. every new game session). Never persisted. Set to `true` when the player activates the dismiss button.

```typescript
const [guideHidden, setGuideHidden] = useState(false)
```

### Derived `GuideState` fields

Computed with `useMemo` inside `GameScreen`. All five fields are derived from values already available in the component:

| Field | Source |
|---|---|
| `hasMoved` | `Boolean(here && (Math.abs(here.x) > 0.5 \|\| Math.abs(here.z) > 0.5))` |
| `distToNearestOpenTask` | Min Euclidean distance from `here` to any `LANDMARKS` entry whose `id` is in the set of `todo`-status task landmark IDs; `Infinity` when `here` is `null` or `!practice` |
| `isOrderBoxOpen` | `Boolean(orderFor)` |
| `didLastOrderMiss` | `Boolean(result && result.feedback.length > 0)` |
| `tasksLeft` | `myTasks.filter(t => t.data.status === 'todo').length` |

`distToNearestOpenTask` and `tasksLeft` share the same filter over `myTasks`, so they should be computed together in one `useMemo` to avoid duplicate work:

```typescript
const { distToNearestOpenTask, tasksLeft } = useMemo(() => {
  if (!here || !practice) return { distToNearestOpenTask: Infinity, tasksLeft: 0 }
  const openLandmarkIds = new Set(
    myTasks.filter(t => t.data.status === 'todo').map(t => t.data.landmarkId)
  )
  let best = Infinity
  for (const l of LANDMARKS) {
    if (!openLandmarkIds.has(l.id)) continue
    const d = dist(l, here)
    if (d < best) best = d
  }
  return {
    distToNearestOpenTask: best,
    tasksLeft: openLandmarkIds.size,
  }
}, [here, practice, myTasks])
```

### `guideLineText` derived value

Computed inline (not in a `useMemo`, since it is a cheap pure-function call gated on two booleans):

```typescript
const guideLineText = !practice || guideHidden
  ? null
  : ghostLine({
      hasMoved: Boolean(here && (Math.abs(here.x) > 0.5 || Math.abs(here.z) > 0.5)),
      distToNearestOpenTask,
      isOrderBoxOpen: Boolean(orderFor),
      didLastOrderMiss: Boolean(result && result.feedback.length > 0),
      tasksLeft,
    })
```

### `Ghost_Guide` JSX

Replaces the existing walk-hint conditional block. The current structure in `GameScreen`:

```tsx
{playing && me && !orderFor && (
  <div className="si-walkhint">...</div>
)}
```

Must become:

```tsx
{playing && me && !orderFor && (
  practice && guideLineText !== null ? (
    <div className="si-ghost-guide" role="status" aria-live="polite">
      <Ghost size={16} className="si-ghost-icon" aria-hidden="true" />
      <span className="si-ghost-text">{guideLineText}</span>
      <button
        className="si-ghost-dismiss"
        aria-label="Dismiss guide"
        onClick={() => setGuideHidden(true)}
      >
        <X size={12} />
      </button>
    </div>
  ) : !practice ? (
    <div className="si-walkhint">
      {ghost ? (
        <><Ghost size={13} /> You are a ghost. Finish your tasks to help the crew.</>
      ) : (
        'WASD or click to walk. Swipe with two fingers or drag to look around. Walk up to a landmark to work there.'
      )}
    </div>
  ) : null
)}
```

This preserves the walk-hint for non-practice sessions without any change to its markup, class, or logic.

### `X` icon import

`X` is already imported in `GameScreen.tsx` from `lucide-react`. `Ghost` is also already imported.

---

## Data Models

No new data models. The `GuideState` interface is already defined and exported from `src/game/guide.ts`:

```typescript
export interface GuideState {
  hasMoved: boolean
  distToNearestOpenTask: number
  isOrderBoxOpen: boolean
  didLastOrderMiss: boolean
  tasksLeft: number
}
```

All values flowing into `GuideState` are plain numbers and booleans derived synchronously from existing React state. No server calls, no subscriptions, no new records.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: ghostLine output invariant

*For any* valid `GuideState`, `ghostLine` returns either `null` or a string that is non-empty, shorter than 90 characters, contains no newline characters, and contains no two sentence-ending periods separated only by whitespace.

**Validates: Requirements 2.3, 2.11**

### Property 2: ghostLine always responds to known terminal states

*For any* `GuideState` where `tasksLeft === 0`, `ghostLine` returns a non-null string; and for any `GuideState` where `tasksLeft > 0` and `hasMoved === false`, `ghostLine` also returns a non-null string.

**Validates: Requirements 2.5, 2.6**

### Property 3: distToNearestOpenTask correctness

*For any* player position `here` and any non-empty set of open-task landmarks, the value of `distToNearestOpenTask` computed in `GameScreen` equals `Math.min(...openLandmarks.map(l => Math.hypot(l.x - here.x, l.z - here.z)))`.

**Validates: Requirements 4.1, 4.2**

### Property 4: hasMoved threshold correctness

*For any* 2D position `(x, z)`, `hasMoved` is `true` if and only if `here` is non-null and (`Math.abs(x) > 0.5` or `Math.abs(z) > 0.5`).

**Validates: Requirements 4.3**

### Property 5: derived boolean fields correctness

*For any* combination of `result` (null, `{feedback: []}`, `{feedback: ['...', ...]}`) and `orderFor` (null or a Landmark), `didLastOrderMiss` equals `result !== null && result.feedback.length > 0`, and `isOrderBoxOpen` equals `orderFor !== null`.

**Validates: Requirements 4.4, 4.5**

---

## Error Handling

The integration introduces no new failure modes. All derived values have safe defaults:

- `distToNearestOpenTask` falls back to `Infinity` when `here` is `null` or the game is not in practice mode. `ghostLine` handles `Infinity` correctly through its branch logic (the `> 3` check evaluates to `true`, so the "keep walking" line is returned).
- `tasksLeft` falls back to `0` in the same guard, which causes `ghostLine` to return the congratulations sentence — an acceptable degradation that is immediately overwritten when real data arrives.
- `guideLineText` is never rendered if `ghostLine` returns `null`; the guide element is simply absent.
- Dismissing the guide is instant, local, and reversible only by remounting the component (starting a new session). There is no async path and no error state.

---

## Testing Strategy

### Unit tests (already in `src/game/guide.test.ts`)

The existing test file covers:

- Deterministic branch tests: each `ghostLine` case exercised with a concrete `GuideState`.
- Exhaustive combination loop: all permutations of `hasMoved ∈ {false, true}`, `distToNearestOpenTask ∈ {0, 1, 3, 4, 10, 30}`, `isOrderBoxOpen ∈ {false, true}`, `didLastOrderMiss ∈ {false, true}`, `tasksLeft ∈ {0, 1, 2, 5}`, asserting the output invariant of Property 1 for each combination.

No additional unit tests for `guide.ts` are needed.

### Property-based tests

The property-based testing library for this project is **vitest** with an exhaustive enumeration approach (already in use in `guide.test.ts`), covering the finite boolean/discrete input space of `GuideState`. Because the input space is small and fully enumerable (2 × 2 × 2 × N distances × N task counts), random generation adds no coverage over exhaustive enumeration. The existing loop in `guide.test.ts` already constitutes property-based testing for Properties 1 and 2.

Properties 3–5 concern derivation logic inside `GameScreen`. These are tested by extracting the derivation expressions into inline unit tests that verify the mapping for representative inputs:

- Property 3: test the `distToNearestOpenTask` `useMemo` logic in isolation with several `(here, tasks)` combinations.
- Property 4: test the `hasMoved` boolean for positions at, inside, and outside the ±0.5 threshold on each axis.
- Property 5: test `didLastOrderMiss` and `isOrderBoxOpen` for all three `result` shapes and both `orderFor` values.

Each property test references its design property with a tag comment:

```typescript
// Feature: practice-ghost-guide, Property 1: ghostLine output invariant
// Feature: practice-ghost-guide, Property 3: distToNearestOpenTask correctness
```

Minimum 100 iterations applies to any randomised test. The exhaustive-loop test in `guide.test.ts` already exceeds this.

### Integration smoke tests

Manual verification checklist (not automated, because they require a live React + 3D environment):

- Ghost Guide appears on session start in Practice mode.
- Ghost Guide does not appear in a standard multiplayer game.
- Dismissing the guide hides it for the remainder of the session.
- Starting a new practice session shows the guide again (component remounts, state resets).
- Walk-hint still appears in non-practice play sessions.
- Screen reader announces hint text changes (`role="status"`, `aria-live="polite"`).
- Dismiss button is reachable by keyboard (Tab focus, Enter/Space activation).
- On a 720 px viewport the guide uses the mobile size rules from `.si-ghost-guide`'s `@media` block.
- With `prefers-reduced-motion: reduce` set, the guide entrance animation is suppressed by the existing global rule in `game.css`.
