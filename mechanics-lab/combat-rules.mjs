export function resolveMelee({ distance, facingDot, maxRange = 3.15, minFacingDot = 0.05 }) {
  return { hit: Number.isFinite(distance) && Number.isFinite(facingDot) && distance <= maxRange && facingDot >= minFacingDot };
}

export function resolveAuraActivation({ energy, cooldown, distance, cost = 35, radius = 4.5 }) {
  if (cooldown > 0) return { ok: false, reason: 'cooldown' };
  if (energy < cost) return { ok: false, reason: 'energy' };
  const hit = Number.isFinite(distance) && distance <= radius;
  return { ok: true, energyAfter: energy - cost, hit, initialDamage: hit ? 18 : 0, burnDuration: hit ? 3 : 0 };
}

export function resolveEnemyStrike({ distance, invulnerable, range = 2.15, damage = 13 }) {
  if (!Number.isFinite(distance) || distance > range) return { result: 'miss', damage: 0 };
  if (invulnerable) return { result: 'dodged', damage: 0 };
  return { result: 'hit', damage };
}

export function resolveBurnTick({ elapsed, interval = 1, damage = 5 }) {
  if (elapsed < interval) return { damage: 0, remainder: elapsed };
  return { damage, remainder: elapsed - interval };
}
