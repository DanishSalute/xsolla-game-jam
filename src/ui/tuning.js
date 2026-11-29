// Lane C tunables: HUD timings, volumes, screen texts.

export const UI_TUNING = Object.freeze({
  title: 'DIE ONCE',
  tagline: 'You die once.',
  startHint: 'PRESS ENTER OR CLICK TO START',
  pauseHint: 'Paused — press P or click to resume',
  retryHint: 'Press Enter or click to fight again',
  // M mutes; shown on the title screen.
  muteHint: 'M: mute',
  // Opening story scene (src/ui/story.js): once per page load before round 1. enabled:false removes it.
  // epilogueDelay: seconds the CHAMPION screen shows before the "home sweet home" scene plays over it.
  // enrageDelay: seconds after the Witch enrages before she shouts her line (pauses the game).
  // encounterDelay: seconds after the Zombie or the Witch enters before its encounter scene pauses the game.
  // turningDelay: seconds after the Zombie's round clear before the old-woman scene pauses the game for itself.
  story: { enabled: true, charsPerSecond: 42, glitchMs: 700, epilogueDelay: 2.5, turningDelay: 0.7, encounterDelay: 0.5, enrageDelay: 0.4 },
  // Player HP bar: how many blocks it is cut into, and the colour once HP ratio drops below each step.
  // Checked top to bottom; anything below the last step is red.
  hpSegments: 10,
  hpLevels: Object.freeze([
    Object.freeze({ above: 0.7, name: 'green' }),
    Object.freeze({ above: 0.45, name: 'yellow' }),
    Object.freeze({ above: 0.2, name: 'orange' }),
  ]),
});
