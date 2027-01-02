import { create, update } from '../js/game.js';
import { load } from '../js/settings.js';
const levels = await load();
let count = 0;
function check(name, value) {
  if (!value) throw Error(name);
  document.querySelector('pre').textContent += 'PASS  ' + name + '\n';
  count++;
}
let s = create(levels[0]);
const tick = (keys = {}, action) => update(s, keys, action, 1 / 120);
import { gravity } from '../js/gravity.js';
import { impact } from '../js/collision.js';
import { interact } from '../js/rescue.js';
import { engine } from '../js/spacecraft.js';
check('Thrust', engine({
  fuel: 1,
  angle: 0
}, {
  w: true
}, .1).x === 110);
check('Gravity', gravity({
  x: 0,
  y: 0
}, [{
  x: 20,
  y: 0,
  mass: 800
}]).x === 1);
tick({
  w: true
});
check('Velocity', s.p.vy < 0);
check('Fuel', s.p.fuel < 45);
check('Collision', impact(s.planets[0], s.planets));
s.p.x = -235;
s.p.y = 45;
interact(s);
check('Rescue', s.people.length === 2);
s.people = [];
s.p.x = s.p.y = 0;
s.speed = 100;
interact(s);
check('Unsafe docking', !s.result);
s.speed = 50;
interact(s);
check('Dock', s.result === 'win');

const b = create(levels[0]);
b.p.x = 560;
update(b, {}, false, 1 / 120);
check('Boundary', Boolean(b.result) && b.result !== 'win');

const f = create(levels[0]);
f.p.fuel = 0;
update(f, {}, false, 1 / 120);
check('Empty fuel', Boolean(f.result) && f.result !== 'win');

document.title = count + ' passed';