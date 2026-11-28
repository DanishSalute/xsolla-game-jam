# DECISIONS.md — append-only

Newest at the bottom. One line each: `- [time KL] [who] decision — why`.
Anything that changes the events contract, config names, file layout or scope goes here.

- [28 Nov] [setup] Engine: three.js, plain ES modules, no build step, orthographic camera with sprite quads — allowed by the jam, AI agents are fluent in it, text files merge cleanly, no export step.
- [28 Nov] [setup] Lanes A/B/C with file ownership; gameplay → FX/UI only via `src/core/events.js` — three agents can work in parallel without merge conflicts.
- [28 Nov] [setup] Short branches + PRs merged to main every 30–90 min; main always playable.
