---
inclusion: fileMatch
fileMatchPattern: ["src/server/builder-agent.ts", "src/server/meeting-ai.ts", "src/game/prompting.ts", "src/game/catalog.ts"]
---

# The AI in the game

Two parts of the game call a language model: the builder (`src/server/builder-agent.ts`) and the AI players' meeting talk (`src/server/meeting-ai.ts`). The model id is the `AGENT_MODEL` constant.

## How the builder is kept honest

- **It can only pick from a list.** The model answers with tool calls that name a catalog object and a color from a fixed list. It never writes code and never picks coordinates. The server chooses every position.
- **It never sees the task.** The builder gets the player's words and nothing else. It does not know the task, the role or who is the Impostor, so it cannot help or hurt anyone. It can only follow the words it was given.
- **A player's order is untrusted text.** Whatever a player types, the only thing that can come out is a catalog tool call. Each tool call is checked against a schema: the type must be in `BUILD_TYPES` and the color in `COLOR_NAMES`, or the call is rejected.
- **Wreck mode is narrower still.** It can knock over, paint or take away things that already stand at the landmark.

## Why the game never stalls

Every model call has a plain code fallback: `keywordBuild`, `keywordEdit` and `keywordWreck` for the builder, and fixed lines and votes for meetings. If the model is slow, down or returns nothing usable, the fallback answers. The unit tests run on the fallbacks, so they pass with no model at all.

## Limits that control cost

| Limit | Value | Where |
|---|---|---|
| Characters in one order | 140 | `ORDER_MAX_CHARS` |
| Objects from one order | 4 | `MAX_ITEMS_PER_ORDER` |
| Time between a player's orders | 4 seconds | `ORDER_COOLDOWN_MS` |
| Model steps for one build | 4 | `stepCountIs(4)` |
| Reply calls in one meeting | 10 | `MAX_REPLY_CALLS` |

AI players' own tasks and wrecks use fixed builds and never call the model.

## Rules for changes here

- A new model call needs a step cap or a timeout, a fallback in plain code, and a test that passes on the fallback.
- Never pass the task, a role or another player's data to the builder.
- Never let model output reach the game without a schema that limits it to the catalog and the color list.
- Do not raise a limit in the table without changing the "AI cost control" part of `SPEC.md` in the same change.
- Do not change `AGENT_MODEL` without asking.
