// Dawnreef Ember — True North: keyboard state with edge-triggered presses.
export function createInput() {
  const held = new Set();
  const pressed = new Set();
  const GAME_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyR', 'Enter'];

  function keyOf(e) {
    if (e.code === 'Space') return 'Space';
    return e.code;
  }

  function onDown(e) {
    const k = keyOf(e);
    if (GAME_KEYS.includes(k)) e.preventDefault();
    if (!held.has(k)) pressed.add(k);
    held.add(k);
  }

  function onUp(e) {
    held.delete(keyOf(e));
  }

  window.addEventListener('keydown', onDown);
  window.addEventListener('keyup', onUp);

  function axis() {
    let x = 0, y = 0;
    if (held.has('ArrowLeft') || held.has('KeyA')) x -= 1;
    if (held.has('ArrowRight') || held.has('KeyD')) x += 1;
    if (held.has('ArrowUp') || held.has('KeyW')) y -= 1;
    if (held.has('ArrowDown') || held.has('KeyS')) y += 1;
    if (x !== 0 && y !== 0) { x *= 0.7071; y *= 0.7071; }
    return { x, y };
  }

  function wasPressed(code) {
    return pressed.has(code);
  }

  function endFrame() {
    pressed.clear();
  }

  return { held, axis, wasPressed, endFrame };
}
