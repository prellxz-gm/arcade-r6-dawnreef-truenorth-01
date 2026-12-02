// Dawnreef Ember — True North: every pixel the player sees.
import { COMBO, EEL, MOTH, SPARK, VIEW } from './config.js';

function sky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#ffe3a3');
  g.addColorStop(0.45, '#f7b267');
  g.addColorStop(0.8, '#e8836b');
  g.addColorStop(1, '#7c4a6e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function sunAndRays(ctx, t) {
  const sx = 1050, sy = 130;
  ctx.save();
  ctx.translate(sx, sy);
  for (let i = 0; i < 7; i++) {
    const a = -0.5 + i * 0.42 + Math.sin(t * 0.12 + i) * 0.03;
    ctx.save();
    ctx.rotate(a);
    const rg = ctx.createLinearGradient(0, 0, 0, 700);
    rg.addColorStop(0, 'rgba(255,244,200,0.34)');
    rg.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-26, 700);
    ctx.lineTo(26, 700);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  const sg = ctx.createRadialGradient(0, 0, 8, 0, 0, 150);
  sg.addColorStop(0, 'rgba(255,250,220,0.95)');
  sg.addColorStop(0.35, 'rgba(255,214,120,0.75)');
  sg.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(0, 0, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8dc';
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function reefLayer(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  for (const p of points) ctx.lineTo(p[0], p[1]);
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();
}

function reefs(ctx) {
  reefLayer(ctx, [[0, 560], [120, 470], [260, 540], [420, 450], [600, 530], [760, 460], [920, 540], [1080, 470], [1280, 540]], 'rgba(94,52,110,0.55)');
  reefLayer(ctx, [[0, 620], [150, 540], [320, 610], [520, 530], [700, 615], [900, 545], [1100, 620], [1280, 560]], 'rgba(46,90,96,0.75)');
  reefLayer(ctx, [[0, 680], [180, 610], [380, 675], [580, 600], [800, 680], [1020, 615], [1280, 685]], '#173f3a');
  ctx.fillStyle = '#0f2e2a';
  ctx.beginPath();
  ctx.arc(210, 640, 46, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(860, 655, 58, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1150, 645, 40, Math.PI, 0);
  ctx.fill();
}

function drawSpark(ctx, s, t) {
  const glow = 0.75 + 0.25 * Math.sin(t * 3 * s.pulse + s.phase);
  ctx.save();
  ctx.shadowColor = '#ffbf2e';
  ctx.shadowBlur = SPARK.glow * glow;
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff6c8';
  ctx.beginPath();
  ctx.arc(s.x - s.r * 0.25, s.y - s.r * 0.25, s.r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEel(ctx, e, t) {
  const wig = Math.sin(e.phase) * 10;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = e.segments - 1; i >= 0; i--) {
    const f = i / e.segments;
    const bx = e.x + f * 150;
    const by = e.y + Math.sin(e.phase - f * 2.4) * 16;
    ctx.strokeStyle = i === 0 ? '#241a2e' : '#2e2138';
    ctx.lineWidth = 34 - f * 18;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + 20, by + Math.sin(e.phase - (f + 0.1) * 2.4) * 16);
    ctx.stroke();
  }
  const hx = e.x, hy = e.y + wig * 0.4;
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(hx, hy, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath();
  ctx.arc(hx - 8, hy - 6, 5, 0, Math.PI * 2);
  ctx.arc(hx + 8, hy - 6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0f22';
  ctx.beginPath();
  ctx.arc(hx - 8, hy - 6, 2.2, 0, Math.PI * 2);
  ctx.arc(hx + 8, hy - 6, 2.2, 0, Math.PI * 2);
  ctx.fill();
  if (e.mode === 'telegraph') {
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff3b30';
    ctx.strokeStyle = 'rgba(30,5,0,0.9)';
    ctx.lineWidth = 5;
    ctx.strokeText('!', hx, hy - 38);
    ctx.fillText('!', hx, hy - 38);
  }
  ctx.restore();
}

function drawMoth(ctx, m, t) {
  ctx.save();
  ctx.translate(m.x, m.y);
  if (m.invuln > 0 && Math.floor(t * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  const flap = Math.sin(m.flap) * 0.45;
  const s = m.facing;
  ctx.scale(s, 1);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#2a1608';
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * (0.5 + flap * 0.5) * (side < 0 ? -1 : 1) * 0.4);
    const wy = side * 26;
    const wg = ctx.createLinearGradient(0, 0, -52, wy);
    wg.addColorStop(0, '#ff8c1a');
    wg.addColorStop(1, '#fff3d6');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.ellipse(-14, wy * 0.7, 46, 26, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2a1608';
    ctx.beginPath();
    ctx.arc(-34, wy * 0.55, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#3a2410';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(22, -4, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a1608';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(26, -8);
  ctx.quadraticCurveTo(40, -22, 48, -18);
  ctx.moveTo(26, -2);
  ctx.quadraticCurveTo(42, -10, 50, -4);
  ctx.stroke();
  ctx.restore();
}

function drawHearts(ctx, lives) {
  for (let i = 0; i < 3; i++) {
    const x = 44 + i * 46, y = 44;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = i < lives ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
    ctx.strokeStyle = 'rgba(40,10,10,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-18, -4, -10, -18, 0, -8);
    ctx.bezierCurveTo(10, -18, 18, -4, 0, 12);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawHud(ctx, world) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillStyle = '#fff8e6';
  ctx.strokeStyle = 'rgba(40,16,0,0.85)';
  ctx.lineWidth = 7;
  ctx.strokeText(String(world.score), VIEW.width / 2, 56);
  ctx.fillText(String(world.score), VIEW.width / 2, 56);
  drawHearts(ctx, world.lives);
  ctx.textAlign = 'right';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.strokeText('WAVE ' + world.wave, VIEW.width - 28, 52);
  ctx.fillText('WAVE ' + world.wave, VIEW.width - 28, 52);
  if (world.combo >= 2) {
    const mult = Math.max(1, Math.min(world.combo, COMBO.maxMult));
    const w = 190, x = VIEW.width / 2 - w / 2, y = 70;
    ctx.fillStyle = 'rgba(40,16,0,0.55)';
    ctx.fillRect(x - 4, y - 4, w + 8, 18);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(x, y, (w * world.comboTimer) / (COMBO.windowMs / 1000), 10);
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.strokeText('COMBO x' + mult, VIEW.width / 2, y + 34);
    ctx.fillText('COMBO x' + mult, VIEW.width / 2, y + 34);
  }
  ctx.restore();
}

function drawTitle(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(26,10,40,0.42)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff8e6';
  ctx.strokeStyle = 'rgba(40,16,0,0.9)';
  ctx.lineWidth = 8;
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.strokeText('DAWNREEF EMBER', VIEW.width / 2, 250);
  ctx.fillText('DAWNREEF EMBER', VIEW.width / 2, 250);
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.lineWidth = 6;
  ctx.fillStyle = '#ffd34d';
  ctx.strokeText('— TRUE NORTH —', VIEW.width / 2, 308);
  ctx.fillText('— TRUE NORTH —', VIEW.width / 2, 308);
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = '#fff8e6';
  ctx.strokeText('Arrows / WASD to fly · SPACE dash · SHIFT dive for x3 · eat the golden sparks', VIEW.width / 2, 400);
  ctx.fillText('Arrows / WASD to fly · SPACE dash · SHIFT dive for x3 · eat the golden sparks', VIEW.width / 2, 400);
  ctx.font = 'bold 34px system-ui, sans-serif';
  const pulse = 0.75 + 0.25 * Math.sin(world.time * 4);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffffff';
  ctx.strokeText('PRESS ENTER TO FLY', VIEW.width / 2, 480);
  ctx.fillText('PRESS ENTER TO FLY', VIEW.width / 2, 480);
  ctx.restore();
}

function drawOver(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,6,32,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5a4e';
  ctx.strokeStyle = 'rgba(20,0,0,0.9)';
  ctx.lineWidth = 9;
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.strokeText('GAME OVER', VIEW.width / 2, 220);
  ctx.fillText('GAME OVER', VIEW.width / 2, 220);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.lineWidth = 6;
  ctx.strokeText('FINAL SCORE', VIEW.width / 2, 300);
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 300);
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.lineWidth = 10;
  ctx.fillStyle = '#ffd34d';
  ctx.strokeText(String(world.score), VIEW.width / 2, 400);
  ctx.fillText(String(world.score), VIEW.width / 2, 400);
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillStyle = '#fff8e6';
  ctx.strokeText('BEST ' + world.best + '   ·   WAVE ' + world.wave, VIEW.width / 2, 470);
  ctx.fillText('BEST ' + world.best + '   ·   WAVE ' + world.wave, VIEW.width / 2, 470);
  const pulse = 0.92 + 0.08 * Math.sin(world.time * 4);
  ctx.globalAlpha = pulse;
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.strokeText('PRESS R TO FLY AGAIN', VIEW.width / 2, 550);
  ctx.fillText('PRESS R TO FLY AGAIN', VIEW.width / 2, 550);
  ctx.restore();
}

export function drawGame(ctx, world, fx) {
  const t = world.time;
  sky(ctx, t);
  sunAndRays(ctx, t);
  reefs(ctx);
  for (const s of world.sparks) drawSpark(ctx, s, t);
  for (const e of world.eels) drawEel(ctx, e, t);
  if (world.state !== 'title') drawMoth(ctx, world.moth, t);
  if (fx) fx.draw(ctx);
  if (world.state === 'playing') drawHud(ctx, world);
  if (world.state === 'title') drawTitle(ctx, world);
  if (world.state === 'over') drawOver(ctx, world);
  const vg = ctx.createRadialGradient(
    VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.55,
    VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.95,
  );
  vg.addColorStop(0, 'rgba(20,6,32,0)');
  vg.addColorStop(1, 'rgba(20,6,32,0.22)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}
