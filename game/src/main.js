// Lari dari Meja Makan — the game itself: modes, the loop, the rules.
// Title → run → caught or escaped, with restart. The run is a chase
// with a destination: the turkey sprints right through yard, barn and
// kitchen, the farmer thinks and hunts behind it, and the gate at the
// far end is freedom. Score is corn plus distance; three lives stand
// between the turkey and the dinner table.
import { VIEW_W, VIEW_H, GROUND_Y, WORLD_LEN, START_LIVES, INVULN_TIME, CORN_SCORE, stageAt } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createTurkey, resetTurkey, updateTurkey } from './turkey.js';
import { createFarmer, createDog, resetFarmer, updateFarmer, updateDog, maybeReleaseDog, farmerLabel } from './farmer.js';
import { buildWorld, resetWorld, coverNear, updateWorld, hitByKnife, hitByVent, fenceHit, reachedGate } from './world.js';
import { drawWorld, drawTurkey, drawFarmer, drawDog, drawHUD, drawButtons, buttonAt } from './render.js';
import { applyShot, autoInput } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const input = createInput(canvas);
const audio = createAudio();

function createGame() {
  return {
    mode: 'title', score: 0, cornScore: 0, lives: START_LIVES, time: 0, t: 0,
    turkey: createTurkey(), farmer: createFarmer(), dog: createDog(),
    world: buildWorld(), camX: 0, toast: '', toastT: 0,
    shot: null, auto: null, autoHid: false, autoHideT: 0, best: 0,
  };
}

const game = createGame();

function showToast(g, s) { g.toast = s; g.toastT = 2.2; }

function startRun(g) {
  g.mode = 'playing';
  g.score = 0; g.cornScore = 0; g.lives = START_LIVES; g.time = 0; g.autoHid = false; g.autoHideT = 0;
  resetTurkey(g.turkey);
  resetFarmer(g.farmer, g.turkey.x);
  g.dog.active = false; g.dog.x = -9999;
  resetWorld(g.world);
  g.camX = 0;
  showToast(g, 'LARI! Petani mengejarmu!');
  audio.gobble();
  statusEl.textContent = 'Run started. Escape to the freedom gate.';
}

function hurt(g, why) {
  if (g.turkey.invuln > 0 || g.mode !== 'playing') return;
  g.lives -= 1;
  g.turkey.invuln = INVULN_TIME;
  g.turkey.x = Math.max(24, g.turkey.x - 40);
  audio.hurt();
  if (g.lives <= 0) {
    g.mode = 'caught';
    audio.caught();
    statusEl.textContent = `Caught! Score ${g.score}. Press Enter to run again.`;
    return;
  }
  if (why === 'farmer') {
    g.farmer.stunned = 1.25;
    g.farmer.state = 'PATROLI';
    g.farmer.patrolHome = g.farmer.x;
    showToast(g, 'KETAHUAN! Petani menangkapmu — lari!');
  } else if (why === 'dog') {
    showToast(g, 'Anjing menggigit! Lari!');
  } else if (why === 'knife') {
    showToast(g, 'Pisau mengenamu! Awas dari atas!');
  } else {
    showToast(g, 'Panas oven! Lompat di atas ventilasi!');
  }
}

function updatePlaying(g, inp, dt) {
  g.time += dt;
  const events = { spotted() { audio.spotted(); showToast(g, 'KETAHUAN! Petani melihatmu!'); } };
  updateTurkey(g.turkey, inp, dt, { coverNear: (x, y) => coverNear(g.world, x, y) });
  updateFarmer(g.farmer, g.turkey, dt, events);
  // The farmer never gives up: a turkey far ahead but in sight is chased.
  const dist = Math.abs(g.turkey.x - g.farmer.x);
  if (g.farmer.state === 'PATROLI' && !g.turkey.hidden && dist > 420 && dist < 800) {
    g.farmer.state = 'KEJAR'; g.farmer.stateT = 0; g.farmer.lastSeenX = g.turkey.x;
  }
  maybeReleaseDog(g.dog, g.turkey, g.farmer);
  updateDog(g.dog, g.turkey, g.farmer, dt);
  updateWorld(g.world, g.turkey.x, dt, events);

  // Fences block a turkey that does not jump.
  const fence = fenceHit(g.world, g.turkey);
  if (fence && g.turkey.onGround && inp.right) {
    g.turkey.x = fence.x - fence.w / 2 - 15;
  }

  // Corn: score and stamina.
  for (const c of g.world.corns) {
    if (!c.taken && Math.abs(c.x - g.turkey.x) < 34 && Math.abs(c.y - g.turkey.y) < 52) {
      c.taken = true;
      g.cornScore += CORN_SCORE;
      g.turkey.stamina = Math.min(100, g.turkey.stamina + 15);
      audio.corn();
    }
  }

  // Hazards.
  if (Math.abs(g.farmer.x - g.turkey.x) < 44 && !g.turkey.hidden && g.turkey.invuln <= 0) hurt(g, 'farmer');
  if (g.dog.active && Math.abs(g.dog.x - g.turkey.x) < 38 && !g.turkey.hidden && g.turkey.invuln <= 0) hurt(g, 'dog');
  if (hitByKnife(g.world, g.turkey) && g.turkey.invuln <= 0) hurt(g, 'knife');
  if (hitByVent(g.world, g.turkey) && g.turkey.invuln <= 0) hurt(g, 'vent');

  // Score is corn eaten plus distance run: it only ever grows.
  g.score = g.cornScore + Math.floor(g.turkey.x / 10);
  g.camX = Math.max(0, Math.min(WORLD_LEN - VIEW_W, g.turkey.x - 320));

  if (reachedGate(g.turkey)) {
    g.mode = 'escaped';
    audio.escaped();
    statusEl.textContent = `Escaped! Score ${g.score}. Press Enter to run again.`;
  }
  if (g.toastT > 0) g.toastT -= dt;
}

function drawTitle(g) {
  const t = g.t;
  drawWorld(ctx, g, 0, t);
  drawTurkey(ctx, 300, GROUND_Y, t, false, 1.2, 0);
  drawFarmer(ctx, 120, GROUND_Y, 'PATROLI', 0, 1, t);
  ctx.fillStyle = 'rgba(30,16,6,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 58px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('LARI DARI', VIEW_W / 2, 118);
  ctx.fillText('MEJA MAKAN', VIEW_W / 2, 180);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('Seekor kalkun. Seorang petani. Satu oven yang menyala.', VIEW_W / 2, 232);
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('KANDANG  →  HALAMAN  →  LUMBUNG  →  DAPUR  →  GERBANG KEBEBASAN ★', VIEW_W / 2, 272);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('← → / A D bergerak   ·   SPASI lompat   ·   SHIFT lari cepat', VIEW_W / 2, 316);
  ctx.fillText('↓ / S sembunyi di jerami & tong   ·   makan jagung untuk stamina', VIEW_W / 2, 342);
  ctx.fillText('Jangan sampai petani menangkapmu — dan jangan masuk oven!', VIEW_W / 2, 368);
  const blink = 0.6 + 0.4 * Math.sin(t * 4);
  ctx.fillStyle = `rgba(255,215,106,${blink})`;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('TEKAN ENTER ATAU KLIK UNTUK MULAI', VIEW_W / 2, 428);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Petani bisa PATROLI, CURIGA, MENGEJAR, MENCARI, dan MENGEPUNG bersama anjingnya.', VIEW_W / 2, 470);
}

function drawEnd(g, escaped) {
  drawWorld(ctx, g, g.camX, g.t);
  if (escaped) {
    drawTurkey(ctx, g.turkey.x - g.camX, GROUND_Y, g.t, false, 2, 0);
  } else {
    drawFarmer(ctx, g.farmer.x - g.camX, GROUND_Y, 'KEJAR', 0, 1, g.t);
    drawTurkey(ctx, g.turkey.x - g.camX, GROUND_Y, g.t, false, 0, 0);
  }
  ctx.fillStyle = escaped ? 'rgba(20,60,20,0.55)' : 'rgba(60,10,5,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = escaped ? '#a9f29a' : '#ff9a8a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText(escaped ? 'LOLOS!' : 'TERTANGKAP!', VIEW_W / 2, 150);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText(
    escaped ? 'Kalkun itu lolos dari meja makan Thanksgiving!' : 'Petani menangkapmu — makan malam Thanksgiving jadi kenyataan.',
    VIEW_W / 2, 212,
  );
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`SKOR AKHIR: ${g.score}`, VIEW_W / 2, 268);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Jarak: ${Math.floor((g.turkey.x / 3600) * 100)}%   ·   Waktu: ${g.time.toFixed(1)} dtk   ·   Jagung dimakan: ${g.cornScore / 10}`, VIEW_W / 2, 306);
  const blink = 0.6 + 0.4 * Math.sin(g.t * 4);
  ctx.fillStyle = `rgba(255,215,106,${blink})`;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('TEKAN ENTER ATAU KLIK UNTUK LARI LAGI', VIEW_W / 2, 424);
}

function draw(g) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (g.mode === 'title') { drawTitle(g); return; }
  if (g.mode === 'caught') { drawEnd(g, false); return; }
  if (g.mode === 'escaped') { drawEnd(g, true); return; }
  drawWorld(ctx, g, g.camX, g.t);
  if (g.dog.active) drawDog(ctx, g.dog.x - g.camX, GROUND_Y, g.t);
  drawFarmer(ctx, g.farmer.x - g.camX, GROUND_Y, g.farmer.state, g.farmer.stateT, g.farmer.dir, g.t);
  drawTurkey(ctx, g.turkey.x - g.camX, g.turkey.y, g.t, g.turkey.hidden, g.turkey.runPhase, g.turkey.invuln);
  drawHUD(ctx, g);
  if (g.toastT > 0) {
    ctx.fillStyle = 'rgba(30,16,6,0.8)';
    ctx.font = 'bold 18px Georgia, serif';
    const w = ctx.measureText(g.toast).width + 36;
    ctx.beginPath();
    ctx.roundRect((VIEW_W - w) / 2, 84, w, 36, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd76a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(g.toast, VIEW_W / 2, 103);
  }
  drawButtons(ctx, 'playing');
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000 || 0.016);
  frame.last = now;
  if (game.shot) { game.t = 1.23; draw(game); return; } // frozen staged scene
  game.t += dt;

  // Merge keyboard with the on-screen mouse buttons.
  const st = input.state;
  let mouseBtn = null;
  if (st.mouse.down) mouseBtn = buttonAt(st.mouse.x, st.mouse.y);
  const tap = input.consumeTap();
  if (tap) {
    audio.unlock();
    if (game.mode !== 'playing') { startRun(game); return; }
    const b = buttonAt(tap.x, tap.y);
    if (b === 'jump') input.state.jump = true;
  }
  const eff = {
    left: st.left || mouseBtn === 'left',
    right: st.right || mouseBtn === 'right',
    jump: input.consumeJump(),
    sprint: st.sprint,
    hideHeld: st.hideHeld || mouseBtn === 'hide',
  };

  if (game.auto) {
    const auto = autoInput(game, game.auto, dt);
    eff.left = auto.left; eff.right = auto.right; eff.sprint = auto.sprint;
    eff.hideHeld = auto.hideHeld;
    if (auto.jump) eff.jump = true;
    // Let the end screen breathe before the self-play driver runs again.
    if (auto.confirm && game.mode !== 'playing') {
      if (!game.autoRestartAt) game.autoRestartAt = game.t + 2.5;
      if (game.t >= game.autoRestartAt) { game.autoRestartAt = 0; startRun(game); return; }
    }
  } else if (input.consumeConfirm() && game.mode !== 'playing') {
    audio.unlock();
    startRun(game);
    return;
  }

  if (game.mode === 'playing') updatePlaying(game, eff, dt);
  draw(game);
}

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function boot() {
  const params = new URLSearchParams(location.search);
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  const shot = params.get('shot');
  if (shot) applyShot(game, shot);
  const auto = params.get('auto');
  if (auto === 'win' || auto === 'lose') { game.auto = auto; startRun(game); }
  window.__game = game; // for play-testing and debugging from the console
  document.addEventListener('visibilitychange', () => { frame.last = performance.now(); });
  requestAnimationFrame(frame);
}

boot();
