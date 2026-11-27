// Lari dari Meja Makan — the farm itself: fences to jump, haystacks
// and barrels to hide behind, corn to eat, falling knives, the oven
// gauntlet and the freedom gate. The layout is fixed by hand so every
// run is fair: the same fence is always jumpable, the same haystack
// always hides. Difficulty grows because the hazards change, not
// because the ground moves.
import { GROUND_Y, KNIFE, OVEN_X0, OVEN_X1, GATE_X, WORLD_LEN } from './config.js';

function fence(x) { return { kind: 'fence', x, w: 26, h: 52 }; }
function hay(x) { return { kind: 'hay', x, w: 74, h: 66 }; }
function barrel(x) { return { kind: 'barrel', x, w: 44, h: 56 }; }
function corn(x, y) { return { kind: 'corn', x, y: y || GROUND_Y - 34, taken: false }; }

export function buildWorld() {
  return {
    fences: [
      fence(420), fence(760), fence(1080), fence(1420), fence(1760),
      fence(2080), fence(2380), fence(2680), fence(2960),
    ],
    covers: [
      hay(560), hay(980), hay(1300), barrel(1620), hay(1900),
      barrel(2200), hay(2520), barrel(2830), hay(3050),
    ],
    corns: [
      corn(330), corn(500), corn(640), corn(880), corn(1120), corn(1250),
      corn(1500), corn(1700), corn(1840), corn(2000), corn(2160), corn(2300),
      corn(2460), corn(2620), corn(2760), corn(2900), corn(3080), corn(3400),
      corn(480, GROUND_Y - 110), corn(1560, GROUND_Y - 110), corn(2720, GROUND_Y - 110),
    ],
    knives: [],
    knifeT: 1.2,
    vents: [
      { x: OVEN_X0 + 30, phase: 0.0 }, { x: OVEN_X0 + 110, phase: 0.5 },
      { x: OVEN_X0 + 190, phase: 0.25 },
    ],
    ventT: 0,
  };
}

export function resetWorld(w) {
  const fresh = buildWorld();
  w.fences = fresh.fences; w.covers = fresh.covers; w.corns = fresh.corns;
  w.knives = []; w.knifeT = 1.2; w.ventT = 0;
}

export function coverNear(w, x, y) {
  for (const c of w.covers) {
    if (Math.abs(x - c.x) < c.w / 2 + 26 && y > GROUND_Y - 90) return c;
  }
  return null;
}

export function updateWorld(w, turkeyX, dt, events) {
  // Falling carving knives start in the barn and never stop.
  if (turkeyX >= KNIFE.firstAt) {
    w.knifeT -= dt;
    if (w.knifeT <= 0) {
      w.knifeT = KNIFE.interval * (0.85 + Math.random() * 0.3);
      w.knives.push({ x: turkeyX + 260 + Math.random() * 220, y: -30, vy: KNIFE.fallSpeed, stuck: 0 });
    }
  }
  for (const k of w.knives) {
    if (k.stuck > 0) { k.stuck -= dt; continue; }
    k.y += k.vy * dt;
    if (k.y >= GROUND_Y - 6) { k.y = GROUND_Y - 6; k.stuck = 0.9; }
  }
  w.knives = w.knives.filter((k) => k.stuck > -0.6 && k.x > turkeyX - 500);
  w.ventT += dt;
  void events;
}

export function ventHot(v, t) {
  // Each floor vent breathes fire on its own rhythm: hot half the cycle.
  return ((t + v.phase * 2.4) % 2.4) < 1.2;
}

export function hitByKnife(w, turkey) {
  for (const k of w.knives) {
    if (k.stuck <= 0 && Math.abs(k.x - turkey.x) < 30 && k.y > turkey.y - 46 && k.y < GROUND_Y + 4) return k;
  }
  return null;
}

export function hitByVent(w, turkey) {
  if (turkey.x < OVEN_X0 || turkey.x > OVEN_X1) return false;
  if (!turkey.onGround) return false;
  for (const v of w.vents) {
    if (Math.abs(turkey.x - v.x) < 26 && ventHot(v, w.ventT)) return true;
  }
  return false;
}

export function fenceHit(w, turkey) {
  for (const f of w.fences) {
    if (Math.abs(turkey.x - f.x) < f.w / 2 + 14 && turkey.y > GROUND_Y - f.h + 6) return f;
  }
  return null;
}

export function reachedGate(turkey) {
  return turkey.x >= GATE_X;
}

export { WORLD_LEN, GATE_X, OVEN_X0, OVEN_X1 };
