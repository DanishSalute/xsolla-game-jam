---
name: jam-review
description: Diff-only code review of the current task — runs scripts/check.mjs, then reads only the changed hunks against the scope card and jam conventions, and reports one finding per line in caveman-review format with severity. Read-only. Use after /jam-test passes, or when the user says review, check my code, or audit this diff.
---

# Jam review (read-only, diff-only)

1. `node scripts/check.mjs` → any FAIL line is a 🔴 finding; copy it, don't re-derive it.
2. `git diff origin/main...HEAD -U3 --stat` then `git diff origin/main -U3 -- <card Files>`
   (includes uncommitted work). Open a full file only to resolve a specific hunk, with offset/limit.
3. Check each hunk for, in order:
   - **Scope:** files outside the card's `Files`; anything in `Out of scope`.
   - **Correctness:** logic vs Done-when, restart leaves no stale state, listeners/timers removed
     on restart, null/empty cases.
   - **Jam conventions:** `dt` not frame counts; no `new`/array/closure allocation inside
     update/render loops; particles pooled; magic numbers → `config.js`; events only via the bus
     and in the contract; no cross-lane imports into `src/game/**`.
   - **Perf cliffs:** per-frame DOM writes, texture/material creation per frame, unbounded arrays.
4. Skip style nits. Don't propose refactors.

## Output (caveman-review format, nothing else)
```
src/fx/shake.js:42: 🔴 bug: decay uses frames not dt. Multiply by dt.
src/fx/pool.js:18: 🟡 risk: pool grows unbounded on burst. Cap at config.MAX_PARTICLES.
src/fx/trail.js:7: ❓ question: why clone material per trail?
totals: 1🔴 1🟡 1❓  @<diff-id>
```
Zero findings → `No issues. @<diff-id>`. 🔴 = must fix before ship. 🟡 = fix if <10 min, else
note in PR body. Append Log `review: <n>🔴 <n>🟡 @<diff-id>`. Any 🔴 → `/jam-build` fix mode.
Do not use `cavecrew-reviewer` (haiku model unavailable on the jam key).
