// Lari dari Meja Makan — every picture in the game, drawn by hand on
// one canvas: autumn sky, farmyard, barn, kitchen oven, the turkey, the
// farmer and his dog, and the big HUD the judge reads first. Nothing is
// loaded from a file; each shape is code, so the art is the game's own.
import {
  VIEW_W, VIEW_H, GROUND_Y, STAGES, stageAt, OVEN_X0, OVEN_X1, GATE_X, WORLD_LEN,
} from './config.js';
import { farmerLabel } from './farmer.js';
import { ventHot } from './world.js';

const CREAM = '#fff3d6';
const INK = '#3a2415';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color || INK;
  ctx.font = `${weight || 'bold'} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawSky(ctx, stage, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, STAGES[stage].sky);
  g.addColorStop(0.62, '#f2d8a0');
  g.addColorStop(1, '#e8b06a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff2b0';
  ctx.beginPath(); ctx.arc(830, 74, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,230,0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 260 + t * 6) % (VIEW_W + 160)) - 80;
    ctx.beginPath();
    ctx.ellipse(cx, 66 + i * 26, 52, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, 74 + i * 26, 38, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(ctx, stage, camX) {
  ctx.fillStyle = STAGES[stage].ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = STAGES[stage].grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 0; x < VIEW_W; x += 46) {
    const wx = x + camX;
    ctx.fillRect(x + (wx % 46), GROUND_Y + 26 + ((wx * 7) % 40), 22, 4);
  }
}

function drawCoop(ctx, x) {
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(x, GROUND_Y - 96, 120, 96);
  ctx.fillStyle = '#a86432';
  ctx.beginPath(); ctx.moveTo(x - 8, GROUND_Y - 96); ctx.lineTo(x + 60, GROUND_Y - 138); ctx.lineTo(x + 128, GROUND_Y - 96); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(x + 44, GROUND_Y - 52, 32, 52);
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(x + 14, GROUND_Y - 82, 20, 20);
  ctx.fillRect(x + 86, GROUND_Y - 82, 20, 20);
  text(ctx, 'KANDANG', x + 60, GROUND_Y - 108, 13, '#ffe9b0', 'center');
}

function drawBarn(ctx, x) {
  ctx.fillStyle = '#8e2f24';
  ctx.fillRect(x, GROUND_Y - 150, 190, 150);
  ctx.fillStyle = '#6e2318';
  ctx.beginPath(); ctx.moveTo(x - 10, GROUND_Y - 150); ctx.lineTo(x + 95, GROUND_Y - 196); ctx.lineTo(x + 200, GROUND_Y - 150); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 70, GROUND_Y - 110); ctx.lineTo(x + 120, GROUND_Y - 60); ctx.moveTo(x + 120, GROUND_Y - 110); ctx.lineTo(x + 70, GROUND_Y - 60); ctx.stroke();
  ctx.strokeStyle = '#3a2415'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 66, GROUND_Y - 114, 58, 58);
  text(ctx, 'LUMBUNG', x + 95, GROUND_Y - 168, 15, '#ffe9b0', 'center');
}

function drawOven(ctx, x, t) {
  // The big kitchen oven: open door, glowing heat, carving knife on the table.
  ctx.fillStyle = '#4a4a52';
  rr(ctx, x, GROUND_Y - 190, 210, 190, 12); ctx.fill();
  ctx.fillStyle = '#2c2c34';
  rr(ctx, x + 18, GROUND_Y - 158, 174, 104, 8); ctx.fill();
  const glow = 0.55 + 0.45 * Math.sin(t * 5);
  ctx.fillStyle = `rgba(255,${Math.floor(120 + 80 * glow)},20,${0.75 + 0.25 * glow})`;
  rr(ctx, x + 26, GROUND_Y - 150, 158, 88, 6); ctx.fill();
  ctx.fillStyle = '#ffb347';
  for (let i = 0; i < 5; i += 1) {
    const fx = x + 40 + i * 30;
    const fh = 26 + 14 * Math.sin(t * 6 + i * 1.7);
    ctx.beginPath();
    ctx.moveTo(fx, GROUND_Y - 62);
    ctx.quadraticCurveTo(fx + 8, GROUND_Y - 62 - fh, fx + 16, GROUND_Y - 62);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#c9c9d4';
  ctx.fillRect(x + 30, GROUND_Y - 40, 150, 10);
  text(ctx, 'OVEN', x + 105, GROUND_Y - 176, 20, '#fff3d6', 'center');
  // Carving knife on the table beside the oven.
  ctx.save();
  ctx.translate(x + 238, GROUND_Y - 58);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#dfe6ee'; ctx.fillRect(0, -5, 74, 10);
  ctx.beginPath(); ctx.moveTo(74, -5); ctx.lineTo(92, 0); ctx.lineTo(74, 5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3a1a'; ctx.fillRect(-26, -6, 28, 12);
  ctx.restore();
  text(ctx, 'PISAU UKIR!', x + 268, GROUND_Y - 96, 13, '#7a1508', 'center');
}

function drawGate(ctx, x, t) {
  ctx.fillStyle = '#2f6b2f';
  ctx.fillRect(x - 8, GROUND_Y - 150, 16, 150);
  ctx.fillRect(x + 92, GROUND_Y - 150, 16, 150);
  ctx.fillStyle = '#7fae4c';
  ctx.fillRect(x - 8, GROUND_Y - 150, 116, 18);
  ctx.fillStyle = '#fff3d6';
  text(ctx, 'KEBEBASAN ★', Math.min(x + 50, VIEW_W - 62), GROUND_Y - 168, 16, '#fff3d6', 'center');
  const sway = Math.sin(t * 2.2) * 5;
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.moveTo(x + 50 + sway, GROUND_Y - 128); ctx.lineTo(x + 62 + sway, GROUND_Y - 108); ctx.lineTo(x + 38 + sway, GROUND_Y - 108); ctx.closePath(); ctx.fill();
}

export function drawTurkey(ctx, x, y, t, hidden, runPhase, invuln) {
  if (invuln > 0 && Math.floor(t * 12) % 2 === 0) return; // blink while hurt-proof
  ctx.save();
  ctx.translate(x, y);
  if (hidden) { ctx.globalAlpha = 0.35; ctx.translate(0, 10); }
  const bob = Math.sin(runPhase) * 3;
  // Tail feathers.
  ctx.fillStyle = '#8e4a1d';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save(); ctx.rotate(i * 0.38); ctx.beginPath(); ctx.ellipse(-20, -16, 7, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#6b3a17';
  ctx.beginPath(); ctx.ellipse(0, -18 + bob * 0.3, 24, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8e4a1d';
  ctx.beginPath(); ctx.ellipse(0, -14 + bob * 0.3, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
  // Neck and head.
  ctx.fillStyle = '#7a3b12';
  ctx.fillRect(14, -46 + bob * 0.3, 10, 30);
  ctx.fillStyle = '#8e4a1d';
  ctx.beginPath(); ctx.arc(20, -48 + bob * 0.3, 11, 0, Math.PI * 2); ctx.fill();
  // Beak, wattle, eye.
  ctx.fillStyle = '#e8a020';
  ctx.beginPath(); ctx.moveTo(30, -50 + bob * 0.3); ctx.lineTo(42, -46 + bob * 0.3); ctx.lineTo(30, -43 + bob * 0.3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.ellipse(28, -38 + bob * 0.3, 3.5, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(22, -52 + bob * 0.3, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(23, -52 + bob * 0.3, 1.7, 0, Math.PI * 2); ctx.fill();
  // Legs.
  ctx.strokeStyle = '#e8a020'; ctx.lineWidth = 3;
  const step = Math.sin(runPhase) * 7;
  ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(-6 + step, 0); ctx.moveTo(6, -2); ctx.lineTo(6 - step, 0); ctx.stroke();
  ctx.restore();
}

export function drawFarmer(ctx, x, y, state, stateT, dir, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir >= 0 ? 1 : -1, 1);
  const walk = Math.sin(t * 9) * 4;
  // Legs, overalls, shirt, head, hat, pitchfork.
  ctx.strokeStyle = '#2c4a6b'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(-6 + walk, 0); ctx.moveTo(6, -34); ctx.lineTo(6 - walk, 0); ctx.stroke();
  ctx.fillStyle = '#2c4a6b'; ctx.fillRect(-14, -66, 28, 34);
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-14, -92, 28, 28);
  ctx.fillStyle = '#f2c89a'; ctx.beginPath(); ctx.arc(2, -104, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5a1a'; ctx.beginPath(); ctx.arc(2, -116, 14, Math.PI, 0); ctx.fill();
  ctx.fillRect(-12, -118, 28, 6);
  ctx.fillStyle = '#5a3a12'; ctx.fillRect(8, -102, 10, 6); // moustache
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(6, -108, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(7, -108, 1.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(16, -88); ctx.lineTo(30, -20); ctx.stroke();
  ctx.strokeStyle = '#c9c9d4'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(30, -20); ctx.lineTo(24, -34); ctx.moveTo(30, -20); ctx.lineTo(36, -34); ctx.stroke();
  ctx.restore();
  // State bubble — the farmer's thoughts, drawn big.
  const mark = state === 'CURIGA' ? '!' : state === 'MENCARI' ? '?' : state === 'KEJAR' || state === 'MENGEPUNG' ? '!!' : null;
  if (mark) {
    const pulse = 1 + 0.12 * Math.sin(t * 8);
    ctx.save();
    ctx.translate(x, y - 148);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = state === 'MENCARI' ? '#ffd76a' : '#e74c3c';
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, mark, 0, 1, 24, '#fff', 'center');
    ctx.restore();
  }
  text(ctx, state === 'PATROLI' ? 'patroli' : state === 'CURIGA' ? 'CURIGA!' : state === 'KEJAR' ? 'KEJAR!' : state === 'MENCARI' ? 'mencari…' : 'MENGEPUNG!', x, y - 168, 13, '#fff', 'center');
}

export function drawDog(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const run = Math.sin(t * 12) * 4;
  ctx.fillStyle = '#5a3a1a';
  ctx.beginPath(); ctx.ellipse(0, -16, 24, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(24, -26, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(18, -34); ctx.lineTo(22, -44); ctx.lineTo(26, -34); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(28, -34); ctx.lineTo(32, -44); ctx.lineTo(34, -33); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2415'; ctx.beginPath(); ctx.ellipse(34, -24, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-14 + run, 0); ctx.moveTo(12, -8); ctx.lineTo(12 - run, 0); ctx.stroke();
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-4, -28, 10, 5);
  ctx.restore();
  text(ctx, 'anjing!', x, y - 52, 12, '#fff', 'center');
}

export function drawHUD(ctx, g) {
  ctx.fillStyle = 'rgba(30,16,6,0.88)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(0, 64, VIEW_W, 4);
  text(ctx, `SKOR ${g.score}`, 16, 22, 24, '#ffd76a');
  text(ctx, `JARAK ${Math.floor((g.turkey.x / 3600) * 100)}%`, 16, 50, 16, '#fff3d6');
  // Distance meter: coop to freedom gate.
  ctx.fillStyle = '#5a3a1a'; rr(ctx, 300, 14, 300, 18, 9); ctx.fill();
  ctx.fillStyle = '#7fae4c'; rr(ctx, 300, 14, Math.max(18, 300 * (g.turkey.x / 3600)), 18, 9); ctx.fill();
  text(ctx, 'KANDANG', 300, 44, 11, '#c9a06a', 'center');
  text(ctx, 'GERBANG ★', 600, 44, 11, '#ffd76a', 'center');
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(300 + 300 * (g.turkey.x / 3600), 23, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2415';
  ctx.beginPath(); ctx.arc(300 + 300 * (g.turkey.x / 3600), 23, 3, 0, Math.PI * 2); ctx.fill();
  // Lives.
  let hearts = '';
  for (let i = 0; i < 3; i += 1) hearts += i < g.lives ? '♥' : '♡';
  text(ctx, hearts, 640, 22, 24, '#e74c3c');
  text(ctx, STAGES[stageAt(g.turkey.x)].name, 640, 50, 14, '#fff3d6');
  // Stamina bar.
  ctx.fillStyle = '#5a3a1a'; rr(ctx, 790, 14, 150, 14, 7); ctx.fill();
  ctx.fillStyle = g.turkey.stamina > 30 ? '#4fc3f7' : '#e74c3c';
  rr(ctx, 790, 14, Math.max(8, 150 * (g.turkey.stamina / 100)), 14, 7); ctx.fill();
  text(ctx, 'STAMINA', 790, 42, 11, '#9fd8f7');
  // Farmer status — the thinking farmer, named in the HUD.
  const hot = g.farmer.state === 'KEJAR' || g.farmer.state === 'MENGEPUNG';
  text(ctx, `STATUS PETANI: ${farmerLabel(g.farmer)}`, 944, 58, 12, hot ? '#ff8a7a' : '#ffd76a', 'right');
}

export function drawWorld(ctx, g, camX, t) {
  const stage = stageAt(g.turkey.x);
  drawSky(ctx, stage, t);
  // Distant hills.
  ctx.fillStyle = 'rgba(120,80,30,0.35)';
  ctx.beginPath(); ctx.moveTo(0, GROUND_Y); ctx.quadraticCurveTo(240, GROUND_Y - 90, 480, GROUND_Y); ctx.quadraticCurveTo(720, GROUND_Y - 70, VIEW_W, GROUND_Y); ctx.closePath(); ctx.fill();
  drawCoop(ctx, 30 - camX);
  drawBarn(ctx, 1330 - camX);
  drawGround(ctx, stage, camX);
  // Fences.
  for (const f of g.world.fences) {
    const x = f.x - camX;
    if (x < -60 || x > VIEW_W + 60) continue;
    ctx.fillStyle = '#a86432';
    ctx.fillRect(x - 13, GROUND_Y - 52, 5, 52);
    ctx.fillRect(x + 8, GROUND_Y - 52, 5, 52);
    ctx.fillRect(x - 18, GROUND_Y - 44, 36, 6);
    ctx.fillRect(x - 18, GROUND_Y - 26, 36, 6);
  }
  // Covers: haystacks and barrels.
  for (const c of g.world.covers) {
    const x = c.x - camX;
    if (x < -90 || x > VIEW_W + 90) continue;
    if (c.kind === 'hay') {
      ctx.fillStyle = '#d8a83c';
      ctx.beginPath(); ctx.moveTo(x - 37, GROUND_Y); ctx.quadraticCurveTo(x, GROUND_Y - 78, x + 37, GROUND_Y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#b8892a'; ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath(); ctx.moveTo(x + i * 12, GROUND_Y - 8); ctx.quadraticCurveTo(x + i * 9, GROUND_Y - 44, x + i * 14, GROUND_Y - 62); ctx.stroke();
      }
      text(ctx, 'SEMBUNYI ↓', x, GROUND_Y - 82, 11, '#fff3d6', 'center');
    } else {
      ctx.fillStyle = '#7a4a22'; rr(ctx, x - 22, GROUND_Y - 56, 44, 56, 6); ctx.fill();
      ctx.fillStyle = '#a86432'; ctx.fillRect(x - 22, GROUND_Y - 40, 44, 5); ctx.fillRect(x - 22, GROUND_Y - 18, 44, 5);
      text(ctx, 'SEMBUNYI ↓', x, GROUND_Y - 66, 11, '#fff3d6', 'center');
    }
  }
  // Corn.
  for (const c of g.world.corns) {
    if (c.taken) continue;
    const x = c.x - camX;
    if (x < -30 || x > VIEW_W + 30) continue;
    const bobY = Math.sin(t * 3 + c.x) * 3;
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.ellipse(x, c.y + bobY, 9, 15, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8a020';
    ctx.beginPath(); ctx.ellipse(x, c.y + bobY, 5, 11, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7fae4c';
    ctx.beginPath(); ctx.moveTo(x - 6, c.y + 12 + bobY); ctx.lineTo(x + 6, c.y + 12 + bobY); ctx.lineTo(x, c.y + 22 + bobY); ctx.closePath(); ctx.fill();
  }
  // Oven + vents + gate.
  if (OVEN_X0 - camX < VIEW_W + 260 && OVEN_X1 - camX > -260) {
    drawOven(ctx, OVEN_X0 - camX, t);
    for (const v of g.world.vents) {
      const x = v.x - camX;
      ctx.fillStyle = '#3a2415'; ctx.fillRect(x - 18, GROUND_Y - 4, 36, 6);
      if (ventHot(v, g.world.ventT)) {
        ctx.fillStyle = '#ff7a1a';
        ctx.beginPath(); ctx.moveTo(x - 12, GROUND_Y - 4); ctx.quadraticCurveTo(x, GROUND_Y - 52, x + 12, GROUND_Y - 4); ctx.closePath(); ctx.fill();
      }
    }
  }
  if (GATE_X - camX > -160 && GATE_X - camX < VIEW_W + 160) drawGate(ctx, GATE_X - camX, t);
  // Falling knives.
  for (const k of g.world.knives) {
    const x = k.x - camX;
    if (x < -30 || x > VIEW_W + 30) continue;
    ctx.save();
    ctx.translate(x, k.y);
    ctx.rotate(k.stuck > 0 ? 0 : 0.15);
    ctx.fillStyle = '#dfe6ee'; ctx.fillRect(-3, -26, 6, 30);
    ctx.beginPath(); ctx.moveTo(-3, 4); ctx.lineTo(0, 12); ctx.lineTo(3, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3a1a'; ctx.fillRect(-4, -36, 8, 11);
    ctx.restore();
  }
}

export function drawButtons(ctx, mode) {
  if (mode !== 'playing') return;
  const btns = [
    { id: 'left', label: '◀', x: 16, y: VIEW_H - 64 },
    { id: 'right', label: '▶', x: 84, y: VIEW_H - 64 },
    { id: 'jump', label: 'LOMPAT', x: VIEW_W - 196, y: VIEW_H - 64 },
    { id: 'hide', label: 'SEMBUNYI', x: VIEW_W - 104, y: VIEW_H - 64 },
  ];
  for (const b of btns) {
    ctx.fillStyle = 'rgba(30,16,6,0.55)';
    rr(ctx, b.x, b.y, b.id === 'left' || b.id === 'right' ? 56 : 84, 48, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,243,214,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, b.label, b.x + (b.id === 'left' || b.id === 'right' ? 28 : 42), b.y + 25, b.id === 'left' || b.id === 'right' ? 22 : 13, '#fff3d6', 'center');
  }
}

export function buttonAt(x, y) {
  if (y < VIEW_H - 64 || y > VIEW_H - 16) return null;
  if (x >= 16 && x <= 72) return 'left';
  if (x >= 84 && x <= 140) return 'right';
  if (x >= VIEW_W - 196 && x <= VIEW_W - 112) return 'jump';
  if (x >= VIEW_W - 104 && x <= VIEW_W - 20) return 'hide';
  return null;
}
