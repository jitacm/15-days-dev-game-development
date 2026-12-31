const codes = {
  ArrowUp: 'w',
  ArrowDown: 's',
  ArrowLeft: 'a',
  ArrowRight: 'd',
  ' ': 'space',
  Escape: 'pause'
};
export function listen(canvas, press, point) {
  const held = new Map();
  function down(id, key) {
    held.set(id, key);
    press(key);
  }
  window.addEventListener('keydown', e => {
    const key = codes[e.key] || e.key.toLowerCase();
    if (!['a', 's', 'w', 'd', 'q', 'r','m','space', 'e', 'pause', '1', '2', '3', 'enter'].includes(key) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.tagName === 'BUTTON' && ['enter', 'space'].includes(key)) return;
    e.preventDefault();
    if (!e.repeat) down(e.code, key);
  });
  window.addEventListener('keyup', e => held.delete(e.code));
  document.querySelectorAll('[data-key]').forEach(button => {
    button.onpointerdown = e => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      down(e.pointerId, button.dataset.key);
    };
    button.onlostpointercapture = button.onpointercancel = button.onpointerup = e => held.delete(e.pointerId);
    button.onclick = e => {
      if (!e.detail) press(button.dataset.key);
      button.blur();
    };
  });
  canvas.onpointerdown = e => {
    const rect = canvas.getBoundingClientRect();
    point((e.clientX - rect.left) * 960 / rect.width, (e.clientY - rect.top) * 540 / rect.height);
  };
  return {
    keys: () => Object.fromEntries([...held.values()].map(k => [k, true])),
    clear: () => held.clear()
  };
}
