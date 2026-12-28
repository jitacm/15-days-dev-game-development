'use strict';

const get = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
let score, hits, misses, totalReaction, target, deadline, frame;
let active = false;

function generateTarget() {
  const radius = 58;
  return {
    x: radius + Math.random() * (canvas.width - 2 * radius),
    y: radius + Math.random() * (canvas.height - 2 * radius),
    radius, born: performance.now()
  };
}

function drawTarget() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = Math.min(1, 0.6 + (performance.now() - target.born) / 350);
  const colors = ['#48d0e0', '#245775', '#ff8a4b'];
  colors.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.radius * (3 - i) / 3, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function calculateDistance(x, y) {
  return Math.hypot(x - target.x, y - target.y);
}

function calculateScore(distance) {
  if (distance <= target.radius / 3) return 30;
  if (distance <= 2 * target.radius / 3) return 20;
  return distance <= target.radius ? 10 : 0;
}

function calculateAccuracy() {
  return hits + misses ? Math.round(100 * hits / (hits + misses)) : 0;
}

function calculateAverageReaction() {
  return hits ? Math.round(totalReaction / hits) : 0;
}

function updateStats() {
  get('score').textContent = score;
  get('hits').textContent = hits;
  get('misses').textContent = misses;
  get('accuracy').textContent = calculateAccuracy() + '%';
  get('reaction').textContent = hits ? calculateAverageReaction() + ' ms' : '--';
}

function handlePointerInput(event) {
  if (!active || event.button !== 0) return;
  const now = performance.now();
  if (now >= deadline) return endGame();
  const box = canvas.getBoundingClientRect();
  const x = (event.clientX - box.left) * canvas.width / box.width;
  const y = (event.clientY - box.top) * canvas.height / box.height;
  const points = calculateScore(calculateDistance(x, y));
  if (points) {
    totalReaction += now - target.born;
    hits++;
    score += points;
    target = generateTarget();
    drawTarget();
  } else {
    misses++;
  }
  updateStats();
}

function updateTimer() {
  const left = deadline - performance.now();
  if (left <= 0) return endGame();
  get('clock').textContent = (Math.ceil(left / 100) / 10).toFixed(1) + ' s';
  if (performance.now() - target.born < 380) drawTarget();
  frame = requestAnimationFrame(updateTimer);
}

function startGame() {
  cancelAnimationFrame(frame);
  active = true;
  score = hits = misses = totalReaction = 0;
  updateStats();
  get('panel').hidden = true;
  get('reset').hidden = false;
  deadline = performance.now() + 30000;
  target = generateTarget();
  drawTarget();
  updateTimer();
}

function endGame() {
  active = false;
  cancelAnimationFrame(frame);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  get('clock').textContent = '0.0 s';
  get('heading').textContent = score + ' points';
  const reactionSummary = hits ? ' • ' + calculateAverageReaction() + ' ms avg reaction' : '';
  get('summary').textContent = hits + ' hits • ' + misses + ' misses • ' + calculateAccuracy() + '% accuracy' + reactionSummary;
  get('panel').hidden = false;
  get('start').textContent = 'Play Again';
  get('reset').hidden = true;
}

function restartGame() {
  startGame();
}

function initializeGame() {
  // Keep circular rings when switching between wide and square playfields.
  function fit() {
    const height = window.innerWidth <= 500 ? 840 : 480;
    if (canvas.height === height) return;
    if (active) {
      const fraction = (target.y - 58) / (canvas.height - 116);
      target.y = 58 + fraction * (height - 116);
    }
    canvas.height = height;
    if (active) drawTarget();
  }
  fit();
  window.addEventListener('resize', fit);
  canvas.addEventListener('pointerdown', handlePointerInput);
  get('start').onclick = startGame;
  get('reset').onclick = restartGame;
}

initializeGame();