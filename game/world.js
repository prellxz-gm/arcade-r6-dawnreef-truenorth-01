// Dawnreef Ember — True North: world state, spawning, movement and scoring.
import { COMBO, DASH, DIVE, EEL, LIVES, MOTH, SPARK, VIEW, eelsForWave, sparksForWave } from './config.js';

export function createWorld() {
  return {
    state: 'title',
    time: 0,
    score: 0,
    best: 0,
    wave: 1,
    lives: LIVES,
    combo: 0,
    comboTimer: 0,
    eatenThisWave: 0,
    quota: sparksForWave(1),
    moth: { x: MOTH.startX, y: MOTH.startY, vx: 0, vy: 0, flap: 0, facing: 1, invuln: 0, dashCd: 0, dashTrail: 0, diving: false, diveTimer: 0 },
    sparks: [],
    eels: [],
    rays: [],
  };
}

function rand(a, b) {
  return a + Math.random() * (b - a);
}

export function spawnCluster(world, cx, cy) {
  const n = SPARK.clusterMin + Math.floor(Math.random() * (SPARK.clusterMax - SPARK.clusterMin + 1));
  const seedAngle = Math.random() * Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const a = seedAngle + rand(-1.1, 1.1) + i * 0.55;
    const d = rand(8, SPARK.clusterSpread);
    world.sparks.push({
      x: Math.min(VIEW.width - 40, Math.max(40, cx + Math.cos(a) * d)),
      y: Math.min(VIEW.height - 150, Math.max(90, cy + Math.sin(a) * d * 0.7)),
      r: rand(SPARK.radiusMin, SPARK.radiusMax),
      phase: Math.random() * Math.PI * 2,
      pulse: rand(0.6, 1.4),
    });
  }
}

export function fillSparks(world, count) {
  for (let i = 0; i < count; i++) {
    spawnCluster(world, rand(180, VIEW.width - 120), rand(140, VIEW.height - 220));
  }
}

export function spawnEel(world, x, y) {
  const speed = EEL.baseSpeed + (world.wave - 1) * EEL.speedPerWave;
  world.eels.push({
    x: x !== undefined ? x : VIEW.width + 60,
    y: y !== undefined ? y : rand(120, VIEW.height - 200),
    speed: speed * rand(0.85, 1.15),
    phase: Math.random() * Math.PI * 2,
    mode: 'swim',
    tele: 0,
    lx: 0, ly: 0,
    segments: 9,
  });
}

export function startGame(world) {
  world.state = 'playing';
  world.score = 0;
  world.wave = 1;
  world.lives = LIVES;
  world.combo = 0;
  world.comboTimer = 0;
  world.eatenThisWave = 0;
  world.quota = sparksForWave(1);
  world.moth.x = MOTH.startX;
  world.moth.y = MOTH.startY;
  world.moth.vx = 0;
  world.moth.vy = 0;
  world.moth.invuln = 0;
  world.moth.dashCd = 0;
  world.sparks = [];
  world.eels = [];
  fillSparks(world, 4);
  spawnEel(world);
}

function nextWave(world, audio, fx) {
  world.wave += 1;
  world.eatenThisWave = 0;
  world.quota = sparksForWave(world.wave);
  world.sparks = [];
  fillSparks(world, 4);
  const want = eelsForWave(world.wave);
  while (world.eels.length < want) spawnEel(world);
  if (audio) audio.wave();
  if (fx) fx.floatText(world.moth.x, world.moth.y - 70, 'WAVE ' + world.wave, '#fff7d6');
}

function eatSpark(world, spark, diving, audio, fx) {
  const mult = Math.max(1, Math.min(world.combo, COMBO.maxMult));
  const value = (diving ? SPARK.diveValue : SPARK.baseValue) * mult;
  world.score += value;
  world.combo += 1;
  world.comboTimer = COMBO.windowMs / 1000;
  world.eatenThisWave += 1;
  if (fx) {
    fx.burst(spark.x, spark.y, '#ffd34d', 10, 190);
    fx.floatText(spark.x, spark.y - 14, '+' + value, diving ? '#ff9d2e' : '#fff3b0');
    if (diving) fx.ring(world.moth.x, world.moth.y, '#ffb347');
  }
  if (audio) {
    if (diving) audio.diveEat();
    else audio.eat(world.combo);
  }
  if (world.eatenThisWave >= world.quota) nextWave(world, audio, fx);
}

function hurtMoth(world, audio, fx) {
  if (world.moth.invuln > 0) return;
  world.lives -= 1;
  world.combo = 0;
  world.comboTimer = 0;
  world.moth.invuln = 1.6;
  world.moth.vx = -260;
  world.moth.vy = -180;
  if (fx) fx.burst(world.moth.x, world.moth.y, '#ff5a4e', 16, 260);
  if (audio) audio.hurt();
  if (world.lives <= 0) {
    world.state = 'over';
    world.best = Math.max(world.best, world.score);
    if (audio) audio.over();
  }
}

export function updateWorld(world, input, dt, audio, fx) {
  world.time += dt;
  const m = world.moth;

  if (world.state !== 'playing') return;

  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }
  if (m.invuln > 0) m.invuln -= dt;
  if (m.dashCd > 0) m.dashCd -= dt;
  if (m.dashTrail > 0) m.dashTrail -= dt;
  if (m.diveTimer > 0) {
    m.diveTimer -= dt;
    if (m.diveTimer <= 0) m.diving = false;
  }

  const ax = input.axis();
  m.vx += ax.x * MOTH.accel * dt;
  m.vy += ax.y * MOTH.accel * dt;
  const dragF = Math.max(0, 1 - MOTH.drag * dt);
  m.vx *= dragF;
  m.vy *= dragF;
  const sp = Math.hypot(m.vx, m.vy);
  if (sp > MOTH.maxSpeed) {
    m.vx = (m.vx / sp) * MOTH.maxSpeed;
    m.vy = (m.vy / sp) * MOTH.maxSpeed;
  }

  if (input.wasPressed('Space') && m.dashCd <= 0) {
    const dx = ax.x !== 0 || ax.y !== 0 ? ax.x : m.facing;
    const dy = ax.y;
    const len = Math.hypot(dx, dy) || 1;
    m.vx = (dx / len) * DASH.speed;
    m.vy = (dy / len) * DASH.speed;
    m.dashCd = DASH.cooldownMs / 1000;
    m.dashTrail = DASH.trailMs / 1000;
    if (audio) audio.dash();
  }

  if (input.wasPressed('ShiftLeft') || input.wasPressed('ShiftRight')) {
    m.diving = true;
    m.diveTimer = DIVE.windowMs / 1000;
    m.vy = Math.max(m.vy, DIVE.speed * 0.6);
    if (fx) fx.ring(m.x, m.y, '#ffb347');
  }

  m.x += m.vx * dt;
  m.y += m.vy * dt;
  m.x = Math.min(VIEW.width - 40, Math.max(40, m.x));
  m.y = Math.min(VIEW.height - 130, Math.max(70, m.y));
  if (Math.abs(m.vx) > 20) m.facing = m.vx > 0 ? 1 : -1;
  m.flap += dt * (6 + sp / 60);

  if (m.dashTrail > 0 && fx) fx.trail(m.x - m.facing * 46, m.y + 6, '#ffb347');

  for (let i = world.sparks.length - 1; i >= 0; i--) {
    const s = world.sparks[i];
    const d = Math.hypot(s.x - m.x, s.y - m.y);
    if (d < MOTH.radius + s.r + 6) {
      world.sparks.splice(i, 1);
      eatSpark(world, s, m.diving, audio, fx);
    }
  }

  for (const e of world.eels) {
    e.phase += dt * 3;
    const dx = m.x - e.x;
    const dy = m.y - e.y;
    const dist = Math.hypot(dx, dy);
    if (e.mode === 'swim') {
      e.x -= e.speed * dt;
      e.y += Math.sin(e.phase) * 42 * dt;
      if (dist < EEL.huntRange && m.invuln <= 0) {
        e.mode = 'telegraph';
        e.tele = EEL.telegraphMs / 1000;
      }
      if (e.x < -90) {
        e.x = VIEW.width + 70;
        e.y = rand(120, VIEW.height - 200);
      }
    } else if (e.mode === 'telegraph') {
      e.tele -= dt;
      if (e.tele <= 0) {
        e.mode = 'lunge';
        e.lx = (dx / (dist || 1)) * EEL.lungeSpeed;
        e.ly = (dy / (dist || 1)) * EEL.lungeSpeed;
      }
    } else {
      e.x += e.lx * dt;
      e.y += e.ly * dt;
      e.lx *= Math.max(0, 1 - 1.4 * dt);
      e.ly *= Math.max(0, 1 - 1.4 * dt);
      if (Math.hypot(e.lx, e.ly) < 60) e.mode = 'swim';
      if (e.x < -90 || e.x > VIEW.width + 120 || e.y < 30 || e.y > VIEW.height - 90) {
        e.mode = 'swim';
        e.x = Math.min(Math.max(e.x, 60), VIEW.width + 70);
      }
    }
    if (dist < MOTH.radius + EEL.radius - 8) hurtMoth(world, audio, fx);
  }
}
