import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveMelee, resolveAuraActivation, resolveEnemyStrike, resolveBurnTick } from '../game/mechanics-lab/combat-rules.mjs';

test('melee only hits inside range and facing arc', () => {
  assert.equal(resolveMelee({ distance: 2, facingDot: .8 }).hit, true);
  assert.equal(resolveMelee({ distance: 4, facingDot: .8 }).hit, false);
  assert.equal(resolveMelee({ distance: 2, facingDot: -.2 }).hit, false);
});

test('Aura rejects cooldown and insufficient energy without spending energy', () => {
  assert.deepEqual(resolveAuraActivation({ energy: 100, cooldown: 1, distance: 2 }), { ok: false, reason: 'cooldown' });
  assert.deepEqual(resolveAuraActivation({ energy: 20, cooldown: 0, distance: 2 }), { ok: false, reason: 'energy' });
});

test('Aura spends energy once and only damages inside radius', () => {
  assert.deepEqual(resolveAuraActivation({ energy: 100, cooldown: 0, distance: 3 }), {
    ok: true, energyAfter: 65, hit: true, initialDamage: 18, burnDuration: 3
  });
  assert.deepEqual(resolveAuraActivation({ energy: 100, cooldown: 0, distance: 8 }), {
    ok: true, energyAfter: 65, hit: false, initialDamage: 0, burnDuration: 0
  });
});

test('enemy strike distinguishes hit, dodge and miss', () => {
  assert.deepEqual(resolveEnemyStrike({ distance: 1, invulnerable: false }), { result: 'hit', damage: 13 });
  assert.deepEqual(resolveEnemyStrike({ distance: 1, invulnerable: true }), { result: 'dodged', damage: 0 });
  assert.deepEqual(resolveEnemyStrike({ distance: 3, invulnerable: false }), { result: 'miss', damage: 0 });
});

test('burn tick retains partial elapsed time and emits damage each second', () => {
  assert.deepEqual(resolveBurnTick({ elapsed: .6 }), { damage: 0, remainder: .6 });
  const tick = resolveBurnTick({ elapsed: 1.4 });
  assert.equal(tick.damage, 5);
  assert.ok(Math.abs(tick.remainder - .4) < 1e-9);
});
