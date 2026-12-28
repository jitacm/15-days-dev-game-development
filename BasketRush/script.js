"use strict";

const canvas = document.querySelector("canvas");
const context = canvas.getContext("2d");
const panel = document.querySelector("section");
const button = document.querySelector("button");
const scoreDisplay = document.querySelector("#score");
const missedDisplay = document.querySelector("#misses");
const BEST_SCORE_KEY = "basketrush-best-score";

function getBestScore() {
  try {
    const saved = Number(localStorage.getItem(BEST_SCORE_KEY));
    return Number.isFinite(saved) && saved > 0 ? saved : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(newBest) {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(newBest));
  } catch {
    // Ignore storage errors so the game still works if storage is unavailable.
  }
}
const fruitTypes = ["apple", "orange", "watermelon"];
const images = {};
const keys = new Set();
const controls = ["ArrowLeft", "ArrowRight", "KeyA", "KeyD"];
const rules = {
  points: 10,
  maxMisses: 5,
  spawnInterval: 1.25, // seconds
  fallSpeed: 185, // canvas pixels per second
  fruitSize: 58
};
const basket = { x: 0, y: canvas.height - 100, width: 160, height: 90, speed: 700 };

let state = "START";
let score = 0;
let bestScore = getBestScore();
let missed = 0;
let fruits = [];
let spawnTimer = 0;
let previousTime = 0;
let frameId = null;

async function initializeGame() {
  basket.x = (canvas.width - basket.width) / 2;
  try {
    await Promise.all([...fruitTypes, "basket", "background"].map(async name => {
      const image = new Image();
      image.src = "assets/" + name + ".svg";
      await image.decode();
      images[name] = image;
    }));
  } catch {
    document.querySelector("#message").textContent = "Check the assets folder and reload.";
    button.hidden = true;
    return;
  }
  renderGame();
  button.textContent = "Start Game";
  button.disabled = false;
}

function startGame() {
  if (state === "PLAYING") return;
  cancelAnimationFrame(frameId);
  keys.clear();
  basket.x = (canvas.width - basket.width) / 2;
  score = 0;
  missed = 0;
  fruits = [];
  spawnTimer = 0;
  updateScore();
  state = "PLAYING";
  panel.hidden = true;
  createFruit();
  previousTime = performance.now();
  frameId = requestAnimationFrame(gameLoop);
}

function createFruit() {
  const size = rules.fruitSize;
  fruits.push({
    type: fruitTypes[Math.floor(Math.random() * fruitTypes.length)],
    x: Math.random() * (canvas.width - size),
    y: -size,
    size
  });
}

function updateBasket(seconds) {
  const left = keys.has("ArrowLeft") || keys.has("KeyA");
  const right = keys.has("ArrowRight") || keys.has("KeyD");
  const direction = Number(right) - Number(left);
  const nextX = basket.x + direction * basket.speed * seconds;
  basket.x = Math.max(0, Math.min(canvas.width - basket.width, nextX));
}

function checkCollision(fruit, previousBottom) {
  // Check the instant the fruit crosses the rim. Moving under it later is too late.
  const rim = basket.y + basket.height * 0.14;
  const crossesRim = previousBottom < rim && fruit.y + fruit.size >= rim;
  const center = fruit.x + fruit.size / 2;
  return crossesRim && center >= basket.x && center <= basket.x + basket.width;
}

function updateFruits(seconds) {
  // Only falling fruit stays in the array, so a catch can never score twice.
  fruits = fruits.filter(fruit => {
    const previousBottom = fruit.y + fruit.size;
    fruit.y += rules.fallSpeed * seconds;
    if (checkCollision(fruit, previousBottom)) {
      score += rules.points;
      updateScore();
      return false;
    }
    if (fruit.y >= canvas.height) {
      missed++;
      updateScore();
      return false;
    }
    return true;
  });
}

function updateScore() {
  scoreDisplay.textContent = score;
  missedDisplay.textContent = missed + " / " + rules.maxMisses;
}

function drawBasket() {
  context.drawImage(images.basket, basket.x, basket.y, basket.width, basket.height);
}

function drawFruits() {
  for (const fruit of fruits) {
    context.drawImage(images[fruit.type], fruit.x, fruit.y, fruit.size, fruit.size);
  }
}

function updateGame(seconds) {
  updateBasket(seconds);
  updateFruits(seconds);
  if (missed >= rules.maxMisses) {
    endGame();
    return;
  }
  spawnTimer += seconds;
  if (spawnTimer >= rules.spawnInterval) {
    spawnTimer -= rules.spawnInterval;
    createFruit();
  }
}

function renderGame() {
  context.drawImage(images.background, 0, 0, canvas.width, canvas.height);
  if (state === "PLAYING") drawFruits();
  drawBasket();
}

function gameLoop(time) {
  // Limit large jumps when the browser delays a frame.
  const seconds = Math.max(0, Math.min((time - previousTime) / 1000, 0.1));
  previousTime = time;
  updateGame(seconds);
  renderGame();
  if (state === "PLAYING") frameId = requestAnimationFrame(gameLoop);
}

function endGame() {
  state = "GAME_OVER";
  keys.clear();
  if (score > bestScore) {
    bestScore = score;
    saveBestScore(bestScore);
  }
  document.querySelector("h1").innerHTML = "Game <span>Over</span>";
  document.querySelector("#message").textContent =
    "Final score: " + score + " • Best score: " + bestScore;
  button.textContent = "Restart Game";
  panel.hidden = false;
}

function restartGame() {
  if (state === "GAME_OVER") startGame();
}

button.addEventListener("click", () => {
  if (state === "START") startGame();
  else restartGame();
});

window.addEventListener("keydown", event => {
  if (state === "PLAYING" && controls.includes(event.code)) {
    event.preventDefault();
    keys.add(event.code);
  }
});
window.addEventListener("keyup", event => keys.delete(event.code));
window.addEventListener("blur", () => keys.clear());

initializeGame();
