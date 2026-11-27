// Lari dari Meja Makan — keyboard and on-screen mouse buttons.
// The game reads one small state object: which way the turkey runs,
// whether it jumps, sprints or tries to hide, and edge-triggered taps
// for starting and restarting. Mouse buttons on the canvas set the same
// flags, so keyboard and mouse drive the exact same moves.
export function createInput(canvas) {
  const keys = new Set();
  const state = {
    left: false, right: false, jump: false, sprint: false,
    hide: false, hideHeld: false, confirm: false, mouse: { x: 0, y: 0, down: false },
  };
  let jumpQueued = false;
  let confirmQueued = false;

  function refresh() {
    state.left = keys.has('ArrowLeft') || keys.has('KeyA') || state.mouseLeft === true;
    state.right = keys.has('ArrowRight') || keys.has('KeyD') || state.mouseRight === true;
    state.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
    state.hideHeld = keys.has('ArrowDown') || keys.has('KeyS');
    state.hide = state.hideHeld || state.mouseHide === true;
    if (jumpQueued) { state.jump = true; jumpQueued = false; }
    if (confirmQueued) { state.confirm = true; confirmQueued = false; }
  }

  window.addEventListener('keydown', (ev) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(ev.code)) ev.preventDefault();
    if (ev.code === 'Space' || ev.code === 'ArrowUp' || ev.code === 'KeyW') jumpQueued = true;
    if (ev.code === 'Enter' || ev.code === 'Space') confirmQueued = true;
    keys.add(ev.code);
    refresh();
  });
  window.addEventListener('keyup', (ev) => { keys.delete(ev.code); refresh(); });
  window.addEventListener('blur', () => { keys.clear(); refresh(); });

  canvas.addEventListener('pointerdown', (ev) => {
    const r = canvas.getBoundingClientRect();
    state.mouse.x = (ev.clientX - r.left) * (960 / r.width);
    state.mouse.y = (ev.clientY - r.top) * (540 / r.height);
    state.mouse.down = true;
    state.mouseTap = { x: state.mouse.x, y: state.mouse.y };
  });
  window.addEventListener('pointerup', () => { state.mouse.down = false; });

  return {
    state,
    consumeJump() { const j = state.jump; state.jump = false; return j; },
    consumeConfirm() { const c = state.confirm; state.confirm = false; return c; },
    consumeTap() { const t = state.mouseTap || null; state.mouseTap = null; return t; },
    setMouseButton(name, on) { state[name] = on; refresh(); },
    refresh,
  };
}
