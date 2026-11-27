// Lari dari Meja Makan — the turkey: running, jumping, sprinting, hiding.
// The turkey always faces right and runs toward the freedom gate; the
// player steers speed and jumps, and ducks behind cover to disappear
// from the farmer's sight. Stamina is the sprint budget: corn refills it.
import { GROUND_Y, TURKEY } from './config.js';

export function createTurkey() {
  return {
    x: 90, y: GROUND_Y, vy: 0, onGround: true,
    hidden: false, hiddenAt: null, stamina: TURKEY.maxStamina,
    invuln: 0, facing: 1, runPhase: 0, gobbleT: 0,
  };
}

export function resetTurkey(t) {
  t.x = 90; t.y = GROUND_Y; t.vy = 0; t.onGround = true;
  t.hidden = false; t.hiddenAt = null; t.stamina = TURKEY.maxStamina;
  t.invuln = 0; t.runPhase = 0;
}

export function updateTurkey(t, inp, dt, world) {
  const sprinting = inp.sprint && t.stamina > 1 && inp.right;
  const speed = sprinting ? TURKEY.sprintSpeed : TURKEY.walkSpeed;
  let moved = false;
  if (inp.right && !t.hidden) { t.x += speed * dt; moved = true; }
  if (inp.left && !t.hidden) { t.x -= speed * dt * 0.7; moved = true; }
  t.x = Math.max(24, Math.min(3580, t.x));
  if (moved) t.runPhase += dt * (sprinting ? 16 : 11);

  if (sprinting) t.stamina = Math.max(0, t.stamina - TURKEY.sprintDrain * dt);
  else if (t.hidden) t.stamina = Math.min(TURKEY.maxStamina, t.stamina + TURKEY.hideRegen * dt);
  else t.stamina = Math.min(TURKEY.maxStamina, t.stamina + TURKEY.idleRegen * dt);

  if (inp.jump && t.onGround && !t.hidden) {
    t.vy = TURKEY.jumpV;
    t.onGround = false;
    t.hidden = false;
  }
  t.vy += TURKEY.gravity * dt;
  t.y += t.vy * dt;
  if (t.y >= GROUND_Y) { t.y = GROUND_Y; t.vy = 0; t.onGround = true; }

  // Hiding only works pressed against a haystack or a barrel.
  const cover = world.coverNear(t.x, t.y);
  if (inp.hideHeld && cover && t.onGround) {
    if (!t.hidden) { t.hidden = true; t.hiddenAt = cover; }
  } else if (t.hidden && (!inp.hideHeld || !cover)) {
    t.hidden = false; t.hiddenAt = null;
  }
  if (t.hidden && t.hiddenAt) { t.x = t.hiddenAt.x; }

  if (t.invuln > 0) t.invuln -= dt;
  t.gobbleT -= dt;
  return { moved, sprinting };
}

export function turkeyVisible(t) {
  return !t.hidden;
}
