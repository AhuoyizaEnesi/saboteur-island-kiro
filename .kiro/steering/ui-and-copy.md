---
inclusion: fileMatch
fileMatchPattern: ["src/game/ui/**", "src/game/game.css", "src/pages/**", "src/game/guide.ts"]
---

# UI and copy

## Look

- A floating island at dusk. Dark glass panels with thin borders over a full screen 3D view.
- Nothing covers the middle of the screen during play.
- Colors come from the CSS variables in `src/game/game.css` (`--ink`, `--muted`, `--line`, `--glass`, `--cyan`, `--red`, `--gold`, `--green`, `--pink`). No hardcoded colors in JSX.
- Cyan means crew and safety. Coral red means the Impostor and danger. Gold means tasks.
- Fonts are Unbounded for display and Sora for everything else.
- No emoji anywhere. Icons come from `lucide-react`.
- Every animation checks `prefers-reduced-motion`.
- Every action has a button, so the game works with mouse and touch as well as keys.

## Words

- Short plain sentences a new player understands at a glance.
- Say what to do next. A message that reports a problem also names the fix.
- A little mischief is welcome. The island has ghosts and an Impostor, and the text can sound like it.
- No placeholder copy. No exclamation marks.
- Never show a ready made prompt for a task. The player writes their own.
