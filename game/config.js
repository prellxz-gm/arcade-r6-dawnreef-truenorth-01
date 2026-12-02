// Dawnreef Ember — True North: every tunable number lives here.
export const VIEW = { width: 1280, height: 720 };

export const MOTH = {
  wingspan: 104,
  radius: 30,
  accel: 2400,
  maxSpeed: 430,
  drag: 2.6,
  startX: 300,
  startY: 360,
};

export const SPARK = {
  baseValue: 40,
  diveValue: 120,
  clusterMin: 3,
  clusterMax: 6,
  clusterSpread: 74,
  radiusMin: 6,
  radiusMax: 14,
  glow: 18,
};

export const EEL = {
  radius: 26,
  baseSpeed: 95,
  speedPerWave: 22,
  huntRange: 300,
  lungeSpeed: 520,
  telegraphMs: 550,
  maxCount: 5,
};

export const DASH = {
  speed: 780,
  cooldownMs: 1200,
  trailMs: 260,
};

export const DIVE = {
  speed: 640,
  windowMs: 700,
};

export const COMBO = {
  windowMs: 2500,
  maxMult: 5,
};

export const LIVES = 3;

export function sparksForWave(wave) {
  return 8 + wave * 2;
}

export function eelsForWave(wave) {
  return Math.min(1 + Math.floor(wave / 2), EEL.maxCount);
}
