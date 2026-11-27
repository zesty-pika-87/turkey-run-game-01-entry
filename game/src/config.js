// Lari dari Meja Makan — tuning numbers for the whole run.
// One place holds every speed, distance and timing so the game can be
// retuned without touching the actors that use the numbers.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 462;
export const WORLD_LEN = 3600;
export const GATE_X = 3520;
export const OVEN_X0 = 3130;
export const OVEN_X1 = 3360;

export const STAGES = [
  { name: 'HALAMAN KANDANG', until: 1200, sky: '#f7c873', ground: '#8a5a2b', grass: '#7fae4c' },
  { name: 'LUMBUNG', until: 2400, sky: '#e89a4e', ground: '#6e4520', grass: '#c98f3d' },
  { name: 'DAPUR', until: WORLD_LEN, sky: '#b85c38', ground: '#5a3a28', grass: '#8a6a4a' },
];

export const TURKEY = {
  w: 46, h: 40, walkSpeed: 175, sprintSpeed: 265,
  jumpV: -560, gravity: 1550, maxStamina: 100,
  sprintDrain: 26, idleRegen: 14, hideRegen: 30,
};

export const FARMER = {
  patrolSpeed: 58, suspiciousTime: 0.75, chaseBase: 168,
  chasePerStage: 12, stunTime: 1.25, catchDist: 44,
  seeDist: 390, searchTime: 2.4,
};

export const DOG = { speed: 205, catchDist: 38, appearAt: 2400 };
export const KNIFE = { firstAt: 1200, interval: 1.7, fallSpeed: 430 };
export const CORN_SCORE = 10;
export const START_LIVES = 3;
export const INVULN_TIME = 2.0;

export function stageAt(x) {
  for (let i = 0; i < STAGES.length; i += 1) {
    if (x < STAGES[i].until) return i;
  }
  return STAGES.length - 1;
}
