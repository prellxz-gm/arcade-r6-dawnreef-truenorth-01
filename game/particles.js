// Dawnreef Ember — True North: trails, bursts, ring pulses and score floats.
export function createParticles() {
  const list = [];

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      list.push({
        kind: 'dot', x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        life: 0.5 + Math.random() * 0.3, maxLife: 0.8,
        size: 2 + Math.random() * 4, color,
      });
    }
  }

  function ring(x, y, color) {
    list.push({ kind: 'ring', x, y, life: 0.45, maxLife: 0.45, size: 12, color });
  }

  function trail(x, y, color) {
    list.push({ kind: 'dot', x, y, vx: 0, vy: 0, life: 0.3, maxLife: 0.3, size: 9, color });
  }

  function floatText(x, y, text, color) {
    list.push({ kind: 'text', x, y, vx: 0, vy: -46, life: 0.9, maxLife: 0.9, size: 24, color, text });
  }

  function update(dt) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life -= dt;
      if (p.life <= 0) { list.splice(i, 1); continue; }
      p.x += (p.vx || 0) * dt;
      p.y += (p.vy || 0) * dt;
      if (p.kind === 'ring') p.size += 260 * dt;
    }
  }

  function draw(ctx) {
    for (const p of list) {
      const a = Math.max(0, p.life / p.maxLife);
      if (p.kind === 'ring') {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'text') {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.font = 'bold 24px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = p.color;
        ctx.strokeStyle = 'rgba(40,16,0,0.85)';
        ctx.lineWidth = 4;
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a + 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  return { list, burst, ring, trail, floatText, update, draw };
}
