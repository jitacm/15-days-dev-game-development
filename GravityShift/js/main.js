import { info, files, load } from './settings.js';
import { create, update, status } from './game.js';
import { draw } from './renderer.js';
import { listen } from './input.js';
import { read, save } from './storage.js';
import { blank, add, target, compare, describe } from './records.js';
import { play, enable, ambience } from './audio.js';
const select = id => document.querySelector(id);
const canvas = select('canvas'),
  ctx = canvas.getContext('2d');
const screen = select('#screen'),
  field = select('#field'),
  stats = select('#stats');
const sound = select('#sound'),
  preferences = read(info.title);
const images = {};
let state = 'loading',
  session,
  index = 0,
  levels,
  elapsed = 0,
  accumulator = 0,
  last = 0;
const step = 1 / 120;
const actions = [];
const fx = name => play(name, info.pitch);
function audio() {
  enable(preferences.muted, info.pitch);
  sound.textContent = preferences.muted ? 'Sound off' : 'Sound on';
}
sound.textContent = preferences.muted ? 'Sound off' : 'Sound on';
sound.onclick = () => {
  preferences.muted = !preferences.muted;
  save(info.title, preferences);
  audio();
  fx('menu');
  sound.blur();
};
function transition(next) {
  state = next;
  actions.length = 0;
  input.clear();
  accumulator = 0;
  screen.hidden = next === 'playing';
  field.hidden = !['playing', 'paused'].includes(next);
  ambience(next === 'playing');
}
function show(next, title, copy, choices, foot = '') {
  transition(next);
  screen.className = next === 'menu' ? 'home' : next === 'won' ? 'won' : 'dialog';
  screen.innerHTML = '<article><small>' + info.tag + '</small><h1>' + title + '</h1><p>' + copy + '</p><nav></nav>' + foot + '</article>';
  for (const [name, handler] of choices) {
    const button = document.createElement('button');
    button.textContent = name;
    button.onclick = () => {
      audio();
      fx('menu');
      handler();
    };
    screen.querySelector('nav').append(button);
  }
}
const best = i => preferences.best[i] ? info.wave ? 'Wave ' + preferences.best[i] : preferences.best[i].toFixed(2) + ' s' : '—';
const record = i => preferences.records[i] || blank();
function records() {
  const choices = [['Back', menu]];
  if (preferences.best.some(Boolean)) choices.push(['Clear records', confirmClear]);
  show('records', 'Records', levels.map((data, i) => describe(data.name, preferences.best[i], record(i))).join('\n\n'), choices);
}
function confirmClear() {
  show('records', 'Clear records?', 'This removes the times, reboots and clears of every room. It cannot be undone.', [['Keep records', records], ['Clear', () => {
    preferences.best = [];
    preferences.records = [];
    save(info.title, preferences);
    records();
  }]]);
}
function menu() {
  const choices = [[info.start, () => start(0)]];
  if (info.select) choices.push([info.select, () => show('select', info.select, '', [...levels.map((data, i) => [data.name + '  ·  ' + best(i), () => start(i)]), ['Back', menu]])]);
  choices.push(['Records', records]);
  if (info.extra) choices.push([info.extra, () => show('help', info.extra, info.detail, [['Back', menu]])]);
  choices.push([info.help, () => show('help', info.help, '<img class="portrait" src="assets/characters/portrait.webp" alt="">' + info.rules + '\n\n' + info.controls + '\nR restarts. Escape pauses. Use the buttons below the field on touchscreens.', [['Back', menu], [info.start, () => start(0)]])]);
  show('menu', '<img src="assets/logo.svg" alt="' + info.title + '">', info.story, choices, '<small>BEST &nbsp; ' + levels.map((_, i) => best(i)).join(' / ') + '</small>');
}
function start(i) {
  index = i;
  session = create(JSON.parse(JSON.stringify(levels[i])), info.wave ? [] : target(preferences.best[i], record(i), levels[i].crystals.length));
  elapsed = 0;
  transition('playing');
  resize();
  render();
}
function toggle() {
  if (state === 'paused') transition('playing');
  else if (state === 'playing') show('paused', 'Paused', levels[index].name, [['Resume', toggle], ['Restart', () => start(index)], ['Main menu', menu]]);
}
function finish() {
  const won = session.result === 'win';
  let news = '';
  if (won && !info.wave) {
    const previous = preferences.best[index];
    const run = { time: elapsed, reboots: session.reboots, splits: session.splits };
    const result = add(previous, record(index), run);
    preferences.best[index] = result.best;
    preferences.records[index] = result.record;
    news = '\n' + compare(previous, run, result);
  }
  save(info.title, preferences);
  fx(session.result);
  const choices = [['Restart', () => start(index)], ['Main menu', menu]];
  if (won && index + 1 < levels.length) choices.unshift(['Next · ' + levels[index + 1].name, () => start(index + 1)]);
  show(won ? 'won' : 'lost', won ? info.win : info.loss, session.message + '\n' + levels[index].name + ' · ' + elapsed.toFixed(2) + ' s' + news, choices);
}
select('#pause').onclick = e => {
  e.currentTarget.blur();
  toggle();
};
select('#restart').onclick = e => {
  e.currentTarget.blur();
  start(index);
};
select('#pad').innerHTML = info.pad.map(([key, label]) => '<button data-key="' + key + '">' + label + '</button>').join('');
const input = listen(canvas, key => {
  if (key === 'pause') toggle();
  else if (key === 'r' && ['playing', 'paused', 'lost', 'won'].includes(state)) start(index);
  else if (state === 'playing' && actions.length < 12) actions.push(key);
}, (x, y) => {
  if (state === 'playing' && actions.length < 12) actions.push({
    x,
    y
  });
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'playing') toggle();
});
window.addEventListener('blur', () => {
  if (state === 'playing') toggle();
});
function resize() {
  const ratio = Math.min(3, Math.max(1, canvas.clientWidth * devicePixelRatio / 960));
  if (canvas.width === Math.round(960 * ratio)) return;
  canvas.width = Math.round(960 * ratio);
  canvas.height = Math.round(540 * ratio);
  ctx.setTransform(canvas.width / 960, 0, 0, canvas.height / 540, 0, 0);
}
new ResizeObserver(resize).observe(canvas);
let previous = '';
function render() {
  ctx.save();
  ctx.drawImage(images.world, 0, 0, 960, 540);
  draw(ctx, session, images, elapsed);
  ctx.restore();
  const html = status(session, elapsed).map(value => '<span>' + value + '</span>').join('');
  if (html !== previous) {
    stats.innerHTML = html;
    previous = html;
  }
  if (info.wave) document.querySelectorAll('[data-key]').forEach(b => b.classList.toggle('selected', b.dataset.key === String(session.choice + 1)));
}
function frame(now) {
  const delta = Math.min(.08, (now - last) / 1000);
  last = now;
  if (state === 'playing') {
    accumulator += delta;
    const keys = input.keys();
    while (accumulator >= step && state === 'playing') {
      accumulator -= step;
      elapsed += step;
      update(session, keys, actions.shift(), step);
      if (session.sound) {
        fx(session.sound);
        session.sound = null;
      }
      if (info.wave && session.cleared > (preferences.best[0] || 0)) {
        preferences.best[0] = session.cleared;
        save(info.title, preferences);
      }
      if (session.result) finish();
    }
    render();
  }
  requestAnimationFrame(frame);
}
async function boot() {
  await Promise.all(Object.entries(files).map(async ([key, path]) => {
    const img = new Image();
    img.src = './assets/' + path;
    await img.decode();
    images[key] = img;
  }));
  levels = await load();
  resize();
  menu();
  requestAnimationFrame(frame);
}
boot().catch(error => {
  console.error(error);
  screen.textContent = 'Unable to load local assets. Open index.html with Live Server and check the console.';
});
