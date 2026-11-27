// Lari dari Meja Makan — staged scenes and self-play drivers.
// A ?shot= scene freezes one honest moment of the real game (title,
// a chase in the yard, a chase in the kitchen, caught, escaped) so the
// screenshots are renders of the game's own code. A ?auto= driver plays
// the real game with synthetic keys through the same input path, so a
// win and a loss can both be proven without a human at the keyboard.
import { GROUND_Y, WORLD_LEN, VIEW_W } from './config.js';

export function applyShot(g, name) {
  g.shot = name;
  g.t = 1.23; // frozen clock: the same flame flicker every render
  const frameCam = () => {
    g.camX = Math.max(0, Math.min(WORLD_LEN - VIEW_W, g.turkey.x - 320));
  };
  if (name === 'start') {
    g.mode = 'title';
    g.turkey.x = 780; g.turkey.y = GROUND_Y;
    g.farmer.x = 60; g.farmer.state = 'PATROLI'; g.farmer.dir = 1;
    g.score = 0; g.lives = 3;
  } else if (name === 'play') {
    g.mode = 'playing';
    g.turkey.x = 1560; g.turkey.y = GROUND_Y - 90; g.turkey.vy = -120; g.turkey.onGround = false;
    g.turkey.runPhase = 2.1;
    g.farmer.x = 1330; g.farmer.state = 'KEJAR'; g.farmer.dir = 1; g.farmer.stateT = 0.4;
    g.dog.active = false;
    g.score = 130; g.lives = 3; g.turkey.stamina = 72;
    g.world.knives = [{ x: 1740, y: 200, vy: 430, stuck: 0 }];
  } else if (name === 'kitchen') {
    g.mode = 'playing';
    g.turkey.x = 3060; g.turkey.y = GROUND_Y - 70; g.turkey.vy = -200; g.turkey.onGround = false;
    g.turkey.runPhase = 4.4;
    g.farmer.x = 2960; g.farmer.state = 'MENGEPUNG'; g.farmer.dir = 1; g.farmer.stateT = 0.6;
    g.dog.active = true; g.dog.state = 'KEJAR'; g.dog.x = 3420; g.dog.y = GROUND_Y;
    g.score = 420; g.lives = 2; g.turkey.stamina = 55;
    g.world.ventT = 0.3;
  } else if (name === 'caught') {
    g.mode = 'caught';
    g.turkey.x = 900; g.turkey.y = GROUND_Y;
    g.farmer.x = 852; g.farmer.state = 'KEJAR'; g.farmer.dir = 1;
    g.score = 210; g.lives = 0;
  } else if (name === 'escaped') {
    g.mode = 'escaped';
    g.turkey.x = 3540; g.turkey.y = GROUND_Y;
    g.farmer.x = 3300; g.farmer.state = 'MENCARI'; g.farmer.dir = 1;
    g.score = 610; g.lives = 2; g.turkey.stamina = 40;
  }
  frameCam();
}

// Synthetic play: the same keys a human would press, decided from the
// world in front of the turkey. Win: sprint right, jump every fence and
// vent, hide once at the first haystack. Lose: stand still.
export function autoInput(g, kind, dt) {
  const inp = { left: false, right: false, jump: false, sprint: false, hideHeld: false };
  if (kind === 'lose') return inp;
  if (g.mode !== 'playing') {
    inp.confirm = true;
    return inp;
  }
  const t = g.turkey;
  inp.right = true;
  inp.sprint = t.stamina > 25;
  // Hide once, at the first haystack, to prove hiding works.
  if (!g.autoHid && t.x > 520 && t.x < 580 && t.onGround) {
    inp.hideHeld = true;
    g.autoHideT = (g.autoHideT || 0) + dt;
    if (g.autoHideT > 1.4) g.autoHid = true;
    return inp;
  }
  // Jump when a fence or a hot vent is close ahead.
  let needJump = false;
  for (const f of g.world.fences) {
    if (f.x - t.x > 0 && f.x - t.x < 95) needJump = true;
  }
  if (t.x > 3130 && t.x < 3360) {
    for (const v of g.world.vents) {
      if (v.x - t.x > 0 && v.x - t.x < 80) needJump = true;
    }
  }
  if (needJump && t.onGround) inp.jump = true;
  return inp;
}
