# Requirements Document

## Introduction

The Ghost Guide is a small, dismissible hint overlay for Practice mode in Saboteur Island. It sits at the bottom-centre of the screen, renders a friendly ghost icon (Lucide `Ghost`), and shows the player exactly one short, slightly mischievous sentence telling them the next thing to do. It replaces the existing static walk-hint (`.si-walkhint`) during Practice sessions. Because Practice is a solo, low-stakes mode, the guide can be chatty; in real games it must never appear. The guide logic lives in a pure function (`ghostLine`) in `src/game/guide.ts`; the UI wrapper lives in `src/game/ui/GameScreen.tsx`; and the CSS class `.si-ghost-guide` goes in `src/game/game.css`.

## Glossary

- **Ghost_Guide**: The overlay component (`div.si-ghost-guide`) that displays the ghost icon, hint text, and dismiss button during Practice mode.
- **ghostLine**: The pure function exported from `src/game/guide.ts` that accepts a `GuideState` object and returns a hint string or `null`.
- **GuideState**: The plain-data input type for `ghostLine` with five fields: `hasMoved`, `distToNearestOpenTask`, `isOrderBoxOpen`, `didLastOrderMiss`, `tasksLeft`.
- **Practice_Mode**: A game session where `game.data.mode === 'practice'`. The player is alone with an AI builder and there is no night clock.
- **Walk_Hint**: The existing static bottom-centre element (`div.si-walkhint`) shown in non-practice play sessions.
- **GameScreen**: The React component in `src/game/ui/GameScreen.tsx` that owns the full game HUD.
- **guideHidden**: A `useState<boolean>` in `GameScreen` that tracks whether the player has dismissed the Ghost Guide for the current session.
- **distToNearestOpenTask**: The Euclidean distance from the player's current position to the nearest landmark that has at least one `todo` task assigned to the player.
- **Open_Task**: A task record for the current player whose `status === 'todo'`.
- **Order_Box**: The build/order panel that opens when the player presses E or taps the Build button at a landmark (`orderFor !== null`).

## Requirements

### Requirement 1: Mode Guard

**User Story:** As a player, I want the Ghost Guide to appear only in Practice mode, so that it never distracts or breaks the experience of a real multiplayer game.

#### Acceptance Criteria

1. WHEN `game.data.mode !== 'practice'`, THE Ghost_Guide SHALL NOT render in any game phase.
2. WHEN `game.data.mode === 'practice'` AND the phase is `play` AND the player record exists AND the player is alive or is a ghost AND the Order_Box is closed, THE GameScreen SHALL render the Ghost_Guide in place of the Walk_Hint.
3. THE Walk_Hint SHALL continue to render during non-practice play sessions exactly as it does today, with no changes to its markup, class, or logic.

---

### Requirement 2: Pure Guide Logic

**User Story:** As a developer, I want the hint text to be computed by a pure, side-effect-free function, so that it can be tested without a React environment.

#### Acceptance Criteria

1. THE ghostLine function SHALL accept exactly one argument of type `GuideState` and return a `string` or `null`.
2. THE ghostLine function SHALL return `null` when it has no additional guidance to offer.
3. WHEN `ghostLine` returns a string, THE ghostLine function SHALL return a value whose `length` is greater than 0 and less than 90 characters.
4. THE ghostLine function SHALL NOT import or reference any browser API, React hook, or module with side effects.
5. WHEN `tasksLeft` is 0, THE ghostLine function SHALL return a congratulatory sentence.
6. WHEN `hasMoved` is `false`, THE ghostLine function SHALL return a sentence instructing the player to walk toward a task landmark.
7. WHEN `hasMoved` is `true` AND `distToNearestOpenTask` is greater than 3 AND `isOrderBoxOpen` is `false`, THE ghostLine function SHALL return a sentence encouraging continued walking.
8. WHEN `hasMoved` is `true` AND `distToNearestOpenTask` is 3 or less AND `isOrderBoxOpen` is `false`, THE ghostLine function SHALL return a sentence instructing the player to open the Order_Box.
9. WHEN `isOrderBoxOpen` is `true` AND `didLastOrderMiss` is `true`, THE ghostLine function SHALL return a sentence advising the player to be more specific in their prompt.
10. WHEN `isOrderBoxOpen` is `true` AND `didLastOrderMiss` is `false`, THE ghostLine function SHALL return a sentence prompting the player to write an order.
11. FOR ALL combinations of valid `GuideState` inputs, THE ghostLine function SHALL return `null` or a non-empty string with no newline characters and no consecutive sentence-ending periods separated only by whitespace.

---

### Requirement 3: Dismissed State

**User Story:** As a player, I want to dismiss the Ghost Guide so that it stays out of my way once I no longer need it, without affecting future games.

#### Acceptance Criteria

1. THE Ghost_Guide SHALL render a dismiss button with an accessible label of `"Dismiss guide"` and a visible close icon.
2. WHEN the player activates the dismiss button, THE GameScreen SHALL set `guideHidden` to `true` and THE Ghost_Guide SHALL no longer render for the remainder of that Practice session.
3. WHEN a new game session begins (component remounts), THE GameScreen SHALL initialise `guideHidden` to `false`, restoring the Ghost Guide for new sessions.
4. THE guideHidden state SHALL be stored in React component state (`useState`) and SHALL NOT be persisted to local storage, a database, or any server action.

---

### Requirement 4: Deriving Guide Inputs

**User Story:** As a developer, I want `distToNearestOpenTask` computed inside `GameScreen`, so that `ghostLine` stays pure and receives only plain numbers.

#### Acceptance Criteria

1. THE GameScreen SHALL compute `distToNearestOpenTask` as the minimum Euclidean distance from the player's current position (`here`) to any landmark whose `id` appears in the set of Open_Task landmark IDs for the current player.
2. WHEN `here` is `null` OR the game is not in Practice_Mode, THE GameScreen SHALL supply `Infinity` as `distToNearestOpenTask` to `ghostLine`.
3. THE GameScreen SHALL pass `hasMoved` as `true` only when `here` is non-null and the player's x or z coordinate deviates from the origin by more than 0.5 units.
4. THE GameScreen SHALL pass `isOrderBoxOpen` as `true` when `orderFor` is non-null.
5. THE GameScreen SHALL pass `didLastOrderMiss` as `true` when the most recent build result (`result`) is non-null and its `feedback` array is non-empty.
6. THE GameScreen SHALL pass `tasksLeft` as the count of the current player's tasks whose `status === 'todo'`.
7. WHEN `guideHidden` is `true` OR `practice` is `false`, THE GameScreen SHALL pass `null` directly as `guideLineText` without calling `ghostLine`.

---

### Requirement 5: Ghost Guide Rendering

**User Story:** As a player, I want to see a friendly ghost icon and a short hint sentence at the bottom of the screen, so that I know what to do next without reading a manual.

#### Acceptance Criteria

1. THE Ghost_Guide SHALL render as a `div` with class `si-ghost-guide`, positioned at the horizontal centre of the viewport and anchored near the bottom of the screen.
2. THE Ghost_Guide SHALL contain the Lucide `Ghost` icon with `aria-hidden="true"` and no emoji.
3. THE Ghost_Guide SHALL contain a `span` displaying the text returned by `ghostLine`.
4. THE Ghost_Guide SHALL carry `role="status"` and `aria-live="polite"` so screen readers announce new hints.
5. WHEN `guideLineText` is `null`, THE GameScreen SHALL render neither `Ghost_Guide` nor `Walk_Hint` during Practice play.
6. WHERE the browser has `prefers-reduced-motion: reduce` set, THE Ghost_Guide SHALL honour the global motion rules already established in `game.css` and SHALL NOT introduce its own motion that bypasses those rules.

---

### Requirement 6: CSS Styling

**User Story:** As a developer, I want the Ghost Guide styled consistently with the existing game HUD glass-panel aesthetic, so that it looks intentional rather than bolted on.

#### Acceptance Criteria

1. THE Ghost_Guide CSS class `.si-ghost-guide` SHALL be defined in `src/game/game.css` and SHALL position the element using `position: absolute`, centred horizontally with `left: 50%` and `transform: translateX(-50%)`, near the bottom of the viewport.
2. THE `.si-ghost-guide` class SHALL use the existing CSS custom properties (`--glass`, `--line`, `--muted`, `--ink`) for background, border, and text colour so it inherits the HUD palette without hardcoded values.
3. THE `.si-ghost-guide` class SHALL set `pointer-events: auto` so the dismiss button is interactive, while the icon and text span remain `pointer-events: none`.
4. WHERE the viewport width is 720 px or less, THE `.si-ghost-guide` class SHALL adopt a narrower width or hide in accordance with the existing mobile breakpoint rules in `game.css`.

---

### Requirement 7: Tests

**User Story:** As a developer, I want automated tests covering `ghostLine` inputs and the character-length property, so that regressions are caught immediately.

#### Acceptance Criteria

1. THE test file `src/game/guide.test.ts` SHALL contain vitest tests that import `ghostLine` and `GuideState` from `src/game/guide.ts`.
2. THE test file SHALL contain at least one test verifying that `ghostLine` tells the player to walk when `hasMoved` is `false`.
3. THE test file SHALL contain at least one test verifying that `ghostLine` returns a congratulations sentence when `tasksLeft` is 0.
4. THE test file SHALL contain at least one test verifying that `ghostLine` returns a different line after the player has moved (`hasMoved: true`) compared to before.
5. THE test file SHALL contain at least one test verifying that `ghostLine` hints at opening the Order_Box when `distToNearestOpenTask` is 2 or less and `isOrderBoxOpen` is `false`.
6. THE test file SHALL contain at least one test verifying that `ghostLine` advises specificity when `isOrderBoxOpen` is `true` and `didLastOrderMiss` is `true`.
7. THE test file SHALL contain a property-based test that iterates over all combinations of at least two boolean values for `hasMoved`, `isOrderBoxOpen`, and `didLastOrderMiss`, at least four distinct `distToNearestOpenTask` values, and at least four distinct `tasksLeft` values, asserting for every combination that the return value is either `null` or a non-empty string shorter than 90 characters with no newline characters.
8. WHEN `npm run validate` is executed in the workspace, THE test suite SHALL pass with zero failures.
