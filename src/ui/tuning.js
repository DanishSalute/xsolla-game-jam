// Lane C tunables: HUD timings, volumes, screen texts.

export const UI_TUNING = Object.freeze({
  title: 'DIE ONCE',
  tagline: 'The zombie rises twice. You die once.',
  startHint: 'Press Enter or click to enter the arena',
  pauseHint: 'Paused — press P or click to resume',
  retryHint: 'Press Enter or click to fight again',
  // M mutes; shown on the title screen.
  muteHint: 'M: mute',
  // Player HP bar: how many blocks it is cut into, and the colour once HP ratio drops below each step.
  // Checked top to bottom; anything below the last step is red.
  hpSegments: 10,
  hpLevels: Object.freeze([
    Object.freeze({ above: 0.7, name: 'green' }),
    Object.freeze({ above: 0.45, name: 'yellow' }),
    Object.freeze({ above: 0.2, name: 'orange' }),
  ]),
});
