---
inclusion: manual
---

# Review checklist

Run this before calling a spec task or a feature done. Report each item as pass or fail with the file and line. Do not fix anything until the list is reported.

1. **Spec matches code.** Every acceptance criterion in `requirements.md` is true of the code as it stands. Every task marked done exists in the code.
2. **Every branch can be reached.** For each new `if` or returned line, name the screen state that reaches it. Remove what nothing can reach.
3. **Text is intact.** No byte order mark, no scrambled characters, no em dashes in text a player reads, no emoji.
4. **Scope held.** List every file the change touched. Flag any file the task did not name.
5. **Rules respected.** No change to `wrangler.toml`, schemas or server actions unless the task asked for it. No new dependency without approval.
6. **Tests mean something.** Each new test would fail if the feature were removed.
7. **Validation.** `npm run validate` passes. Give the test counts.
