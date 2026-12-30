import { spawn, reverse } from './player.js';
import { accelerate } from './physics.js';
import { move, resolve, platforms } from './platforms.js';
import { distance } from './art.js';
import { overlaps } from './collision.js';
import { collect } from './collectibles.js';
import { signed } from './records.js';
export function create(data, target = []) {
  const lifts = data.lifts.map(rect => Object.assign([...rect], {
    origin: rect[1]
  }));
  return {
    ...data,
    lifts,
    walls: platforms({
      ...data,
      lifts
    }),
    time: 0,
    p: spawn(),
    gems: data.crystals.map(([x, y]) => ({
      x,
      y
    })),
    exit: {
      x: 916,
      y: 452
    },
    delay: 0,
    reboots: 0,
    clock: 0,
    splits: [],
    target
  };
}
export function update(s, k, key, dt) {
  const p = s.p;
  s.clock += dt;
  if (s.delay > 0) {
    s.delay -= dt;
    if (s.delay <= 0) s.p = spawn();
    return;
  }
  if (key === 'space') {
    reverse(p);
    p.flash = .24;
    s.sound = 'action';
  }
  p.flash = Math.max(0, (p.flash || 0) - dt);
  move(s, dt);
  accelerate(p, k, dt);
  resolve(p, s.walls, dt);
  p.trail.push([p.x, p.y]);
  if (p.trail.length > 16) p.trail.shift();
  if (s.spikes.some(([x, side, w]) => overlaps(p, [x, side === 1 ? 456 : 60, w, 24], 13))) {
    s.delay = .55;
    s.reboots++;
    s.sound = 'hit';
    return;
  }
  const charged = collect(s);
  while (s.splits.length < s.crystals.length - s.gems.length) s.splits.push(s.clock);
  if (charged && distance(p, s.exit) < 35) {
    s.result = 'win';
    s.message = 'G-17 restored the exit circuit. Reboots: ' + s.reboots;
  }
}
// Compares the latest crystal with the same crystal count in the best run.
// The dash holds the space, so the field does not move when a time appears.
function pace(s) {
  if (!s.target.length) return [];
  const i = s.splits.length - 1;
  return ['Best ' + (i < 0 ? '—' : signed(s.splits[i] - s.target[i]))];
}
export const status = s => [s.name, '◆ ' + (s.crystals.length - s.gems.length) + ' / ' + s.crystals.length, s.delay > 0 ? 'Rebooting…' : s.p.gravity > 0 ? 'Gravity ↓' : 'Gravity ↑', 'Reboots ' + s.reboots, ...pace(s)];
