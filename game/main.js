// Dawnreef Ember — True North: game loop, screens and staged screenshot scenes.
import { VIEW } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createParticles } from './particles.js';
import { createWorld, fillSparks, spawnCluster, spawnEel, startGame, updateWorld } from './world.js';
import { drawGame } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const audio = createAudio();
const input = createInput();
const fx = createParticles();
const world = createWorld();
window.__dawnreef = { world, input, fx };

const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');

function stageScene(name) {
  startGame(world);
  world.best = 3250;
  if (name === 'cover') {
    world.wave = 3;
    world.score = 2840;
    world.combo = 4;
    world.comboTimer = 1.8;
    world.moth.x = 470;
    world.moth.y = 330;
    world.moth.dashTrail = 0.2;
    world.sparks = [];
    spawnCluster(world, 640, 260);
    spawnCluster(world, 820, 420);
    spawnCluster(world, 300, 480);
    spawnCluster(world, 980, 200);
    world.eels = [];
    spawnEel(world, 900, 300);
    spawnEel(world, 1120, 480);
    world.eels[0].mode = 'telegraph';
    world.eels[0].tele = 0.4;
    world.eels[0].x = 760;
    world.eels[0].y = 300;
    fx.trail(400, 336, '#ffb347');
    fx.trail(430, 334, '#ffb347');
  } else if (name === 'wave') {
    world.wave = 5;
    world.score = 3120;
    world.combo = 3;
    world.comboTimer = 1.4;
    world.moth.x = 700;
    world.moth.y = 250;
    world.sparks = [];
    spawnCluster(world, 420, 380);
    spawnCluster(world, 900, 150);
    spawnCluster(world, 1050, 470);
    spawnCluster(world, 180, 220);
    world.eels = [];
    spawnEel(world, 1150, 200);
    spawnEel(world, 1000, 520);
    spawnEel(world, 820, 380);
    world.eels[2].mode = 'telegraph';
    world.eels[2].tele = 0.4;
  } else if (name === 'dash') {
    world.wave = 4;
    world.score = 2980;
    world.combo = 5;
    world.comboTimer = 2.1;
    world.moth.x = 620;
    world.moth.y = 380;
    world.moth.vx = 700;
    world.moth.dashTrail = 0.24;
    world.sparks = [];
    spawnCluster(world, 760, 330);
    spawnCluster(world, 940, 460);
    spawnCluster(world, 480, 200);
    world.eels = [];
    spawnEel(world, 1080, 360);
    spawnEel(world, 900, 540);
    for (let i = 0; i < 9; i++) fx.trail(620 - i * 22, 386 + Math.sin(i) * 4, '#ffb347');
    fx.ring(620, 380, '#ffb347');
    fx.floatText(680, 330, '+360', '#ff9d2e');
  } else if (name === 'over') {
    world.state = 'over';
    world.wave = 4;
    world.score = 3120;
    world.best = 3250;
    world.lives = 0;
    world.sparks = [];
    spawnCluster(world, 300, 200);
    spawnCluster(world, 1000, 480);
    world.eels = [];
    spawnEel(world, 1100, 300);
  }
  world.time = 12.4;
}

let last = performance.now();

function frame(now) {
  if (document.hidden) {
    // A hidden tab must not bank a huge delta for the next visible frame.
    last = now;
    requestAnimationFrame(frame);
    return;
  }
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (!scene) {
    if (world.state === 'title' && (input.wasPressed('Enter') || input.wasPressed('Space'))) {
      audio.unlock();
      startGame(world);
    } else if (world.state === 'over' && input.wasPressed('KeyR')) {
      audio.unlock();
      startGame(world);
    } else if (world.state === 'playing') {
      audio.unlock();
    }
    updateWorld(world, input, dt, audio, fx);
    fx.update(dt);
    input.endFrame();
  }
  drawGame(ctx, world, fx);
  requestAnimationFrame(frame);
}

if (scene) {
  stageScene(scene);
  drawGame(ctx, world, fx);
} else {
  world.sparks = [];
  fillSparks(world, 3);
  spawnEel(world, 1150, 300);
  requestAnimationFrame(frame);
}
