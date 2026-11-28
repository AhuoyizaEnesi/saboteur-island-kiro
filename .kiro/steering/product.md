---
inclusion: always
---

# Product

Saboteur Island is a multiplayer social deduction game, like Among Us, where every task is practice in prompting an AI builder.

## Who it is for

People who use AI tools and get poor results because their prompts leave things out. The game teaches one habit: say what you want, how many, what color and where, then read back what the AI understood.

## How it plays

- 5 or 6 players fix up a floating island before night falls. A round lasts 7 minutes.
- Each task is a hint from an islander. The player turns it into a prompt for the AI builder, for example "a yellow bird on the roof".
- The builder never sees the task, so it cannot guess the answer. Missing details get a default.
- After every prompt an "I read" card shows what the builder took from it and what it filled in.
- One player is secretly the Impostor. They wreck finished tasks and cut the lights.
- Players report wrecks or ring the bell, then meet, argue and vote someone out.
- AI players fill empty seats, so one person can play a full game.
- Practice mode is one player and the builder, with 4 tasks, no Impostor and no clock.

## What must never break

- A full game must reach an ending. Every AI call has a non AI fallback so the game never stalls.
- The server decides everything that matters. Roles and task lists are readable only by their owner.
- Practice mode must work for a first time player with no explanation from a person.

## Source of truth

`SPEC.md` holds the rules and every number. If a change alters a rule or a number, update `SPEC.md` in the same change.
