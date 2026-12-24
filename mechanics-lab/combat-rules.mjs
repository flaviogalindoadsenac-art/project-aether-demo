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
export function xpRequiredForLevel(level) {
  return 100 + Math.max(0, level - 1) * 50;
}
export function resolveExperienceGain({ xp, level, amount }) {
  let total = Math.max(0, xp) + Math.max(0, amount);
  let currentLevel = Math.max(1, level);
  let levelsGained = 0;
  let threshold = xpRequiredForLevel(currentLevel);
  while (total >= threshold) {
    total -= threshold; currentLevel += 1; levelsGained += 1; threshold = xpRequiredForLevel(currentLevel);
  }
  return { xp: total, level: currentLevel, xpToNext: threshold, levelsGained };
}
export function resolveMonsterReward({ monsterType, xpRoll = 0, commonRoll = 0, rareRoll = 1 }) {
  const validType = monsterType === 'kobold' ? 'kobold' : 'goblin';
  const xp = 10 + Math.floor(Math.min(.999999, Math.max(0, xpRoll)) * 6);
  const common = 1 + Math.floor(Math.min(.999999, Math.max(0, commonRoll)) * 2);
  const rare = rareRoll >= 0 && rareRoll < .2 ? 1 : 0;
  return { xp, loot: { monsterType: validType, common, rare, commonResource: validType === 'goblin' ? 'scrap' : 'scale', rareResource: validType === 'goblin' ? 'fang' : 'ore' } };
}
