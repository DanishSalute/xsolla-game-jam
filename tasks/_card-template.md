# #N <task title>
lane: A   branch: <name>/<slug>   owner: <name>

Goal: <one sentence — what the player notices>
Files: <every file this task may touch, e.g. src/fx/hitstop.js (new), src/core/config.js (+2 keys)>
Reads: <files the builder needs for context, max 3>
Events: uses <...>; adds <none | name {payload} → separate contract PR first>
Out of scope: <the tempting extra you are NOT doing>

Done-when:
- <observable result 1>
- <observable result 2>

Test (UI/UX, max 5 steps, each with an expected result):
1. <action> → <expected>
2. <action> → <expected>

## Log (each stage appends ONE line; newest last)
