// GamePix SDK adapter (lane C, task 18). Skeleton: a safe no-op.
// Task 18: read the GamePix SDK docs and map its pause/resume callbacks to sdk:pause / sdk:resume.
// Do NOT invent SDK method names; keep this a no-op when the SDK is not on the page.

/** @param {{ bus: import('../core/events.js').EventBus }} deps */
export function initGamePix({ bus }) {
  return { available: false, bus };
}
