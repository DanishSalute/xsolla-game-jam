// Phase changes (docs/architecture/06-mobs.md): at an HP threshold (or on revive) the mob roars,
// then attacks are enabled/disabled, params change and the rhythm speeds up.

/**
 * Next phase whose HP threshold has been crossed, or null.
 * @param {import('./mob.js').Mob} mob
 * @returns {import('../../core/types.js').MobPhase|null}
 */
export function checkPhase(mob) {
  const next = mob.def.phases[mob.phase - 1]; // phase 1 -> phases[0]
  if (!next || typeof next.at !== 'number') return null;
  return mob.health.ratio <= next.at ? next : null;
}

/** Phase entry triggered by Rise Again, or null. @param {import('./mob.js').Mob} mob */
export function revivePhase(mob) {
  return mob.def.phases.find((p) => p.at === 'revive') ?? null;
}

/**
 * @param {import('./mob.js').Mob} mob
 * @param {import('../../core/types.js').MobPhase} phase
 */
export function applyPhase(mob, phase) {
  mob.phase += 1;
  for (const id of phase.enable ?? []) mob.enabled.add(id);
  for (const id of phase.disable ?? []) mob.enabled.delete(id);
  for (const [path, value] of Object.entries(phase.set ?? {})) {
    // 'potionLob.params.puddleRadius' -> mob.def.attacks[potionLob].params.puddleRadius
    const [attackId, ...keys] = path.split('.');
    let obj = mob.def.attacks.find((a) => a.id === attackId); // def is a per-mob deep copy (scaledDef)
    for (let i = 0; obj && i < keys.length - 1; i++) obj = obj[keys[i]];
    if (obj) obj[keys[keys.length - 1]] = value;
  }
  mob.cycleMul *= phase.cycleMul ?? 1;
  mob.speedMul *= phase.speedMul ?? 1;
}
