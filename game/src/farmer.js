// Lari dari Meja Makan — the farmer and his dog: a thinking pursuer.
// The farmer is a visible state machine: PATROLI strolls, CURIGA stops
// with a "!" when he spots the turkey, KEJAR runs it down, MENCARI
// prowls the last place it was seen with a "?", and MENGEPUNG is the
// kitchen ambush where the dog cuts the escape route from ahead.
// Every state is drawn above the farmer AND named in the HUD.
import { FARMER, DOG, GROUND_Y, stageAt } from './config.js';

export function createFarmer() {
  return {
    x: -220, y: GROUND_Y, state: 'PATROLI', stateT: 0,
    dir: 1, lastSeenX: 0, searchX: 0, patrolHome: 0, stunned: 0,
  };
}

export function createDog() {
  return { x: -9999, y: GROUND_Y, active: false, state: 'TUNGGU', sniffT: 0 };
}

export function resetFarmer(f, turkeyX) {
  f.x = turkeyX - 260; f.y = GROUND_Y; f.state = 'PATROLI';
  f.stateT = 0; f.dir = 1; f.lastSeenX = 0; f.stunned = 0; f.patrolHome = f.x;
}

export function farmerLabel(f) {
  if (f.state === 'PATROLI') return 'PATROLI';
  if (f.state === 'CURIGA') return 'CURIGA!';
  if (f.state === 'KEJAR') return 'MENGEJAR!';
  if (f.state === 'MENCARI') return 'MENCARI…';
  if (f.state === 'MENGEPUNG') return 'MENGEPUNG!';
  return f.state;
}

export function updateFarmer(f, turkey, dt, events) {
  f.stateT += dt;
  if (f.stunned > 0) { f.stunned -= dt; return; }
  const dx = turkey.x - f.x;
  const dist = Math.abs(dx);
  const canSee = !turkey.hidden && dist < FARMER.seeDist && turkey.y > GROUND_Y - 120;
  const stage = stageAt(turkey.x);

  if (f.state === 'PATROLI') {
    f.x += f.dir * FARMER.patrolSpeed * dt;
    if (f.x > f.patrolHome + 160) f.dir = -1;
    if (f.x < f.patrolHome - 160) f.dir = 1;
    if (canSee) {
      f.state = 'CURIGA'; f.stateT = 0; f.lastSeenX = turkey.x;
      events.spotted();
    }
  } else if (f.state === 'CURIGA') {
    if (f.stateT >= FARMER.suspiciousTime) {
      f.state = stage >= 2 ? 'MENGEPUNG' : 'KEJAR'; f.stateT = 0;
    }
    if (!canSee && turkey.hidden) { f.state = 'MENCARI'; f.stateT = 0; f.searchX = f.lastSeenX; }
  } else if (f.state === 'KEJAR' || f.state === 'MENGEPUNG') {
    const chaseSpeed = FARMER.chaseBase + FARMER.chasePerStage * stage;
    f.dir = dx >= 0 ? 1 : -1;
    f.x += f.dir * chaseSpeed * dt;
    if (canSee) f.lastSeenX = turkey.x;
    if (turkey.hidden) { f.state = 'MENCARI'; f.stateT = 0; f.searchX = f.lastSeenX; }
  } else if (f.state === 'MENCARI') {
    const to = f.searchX - f.x;
    if (Math.abs(to) > 12) f.x += Math.sign(to) * 95 * dt;
    if (f.stateT >= FARMER.searchTime) {
      f.state = 'PATROLI'; f.stateT = 0; f.patrolHome = f.x;
    }
    if (canSee) { f.state = 'CURIGA'; f.stateT = 0; f.lastSeenX = turkey.x; events.spotted(); }
  }
}

export function updateDog(dog, turkey, farmer, dt) {
  if (!dog.active) return;
  const dx = turkey.x - dog.x;
  if (dog.state === 'KEJAR') {
    dog.x += Math.sign(dx) * DOG.speed * dt;
    if (turkey.hidden) { dog.state = 'MENCIUM'; dog.sniffT = 0; }
  } else if (dog.state === 'MENCIUM') {
    dog.sniffT += dt;
    if (dog.sniffT > 1.6) { dog.state = 'KEJAR'; }
    if (!turkey.hidden) dog.state = 'KEJAR';
  }
  if (dog.x < turkey.x - 700) { dog.active = false; dog.x = -9999; }
}

export function maybeReleaseDog(dog, turkey, farmer) {
  if (dog.active) return;
  if (turkey.x >= DOG.appearAt && farmer.state === 'MENGEPUNG') {
    dog.active = true;
    dog.state = 'KEJAR';
    dog.x = Math.min(3480, turkey.x + 430);
    dog.y = GROUND_Y;
  }
}
