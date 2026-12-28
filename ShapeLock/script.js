"use strict";

const get = id => document.getElementById(id);
const shapes = {
  triangle: ["50,10 90,86 10,86", "#0c89bf", 4],
  bar: ["10,31 90,31 90,69 10,69", "#e76839", 2],
  elbow: ["14,12 43,12 43,59 86,59 86,88 14,88", "#8851ce", 4],
  arrow: ["10,37 55,37 55,10 92,50 55,90 55,63 10,63", "#d1357d", 4],
  kite: ["18,12 90,40 62,87 10,67", "#008574", 4]
};
// Each row holds shape, starting column and row, target column and row, quarter turns.
const levels = [
  [["triangle",0,1,4,1,1], ["bar",1,4,5,4,1]],
  [["elbow",0,0,5,4,2], ["arrow",1,5,4,0,3], ["kite",2,3,3,2,1]],
  [["bar",5,1,0,4,0], ["arrow",0,1,5,5,2], ["kite",2,0,3,4,3], ["elbow",4,3,1,2,1]]
];
let pieces, selected, level, moves, score;
let playing = false;

function createPieces() {
  return levels[level].map(([name,x,y,tx,ty,goal]) =>
    ({name,x,y,tx,ty,goal,turn:0,locked:false}));
}

function drawBoard() {
  const board = get("board");
  board.replaceChildren();
  for (const target of [true,false]) {
    for (const piece of pieces) {
      const [points,color] = shapes[piece.name];
      const item = document.createElement(target ? "div" : "button");
      item.className = target ? "goal" : "piece";
      item.style.left = (target ? piece.tx : piece.x) * 100 / 6 + "%";
      item.style.top = (target ? piece.ty : piece.y) * 100 / 6 + "%";
      item.innerHTML = `<svg viewBox="0 0 100 100"><polygon points="${points}"
        fill="${target ? "none" : color}" stroke="${color}" stroke-width="5"
        stroke-dasharray="${target ? "8 5" : "none"}" stroke-linejoin="round"/></svg>`;
      item.style.rotate = (target ? piece.goal : piece.turn) * 90 + "deg";
      if (!target) {
        piece.element = item;
        item.setAttribute("aria-label", piece.name);
        item.disabled = !playing;
        item.onclick = () => selectPiece(piece);
      }
      board.append(item);
    }
  }
}

function selectPiece(piece) {
  if (!playing || piece.locked) return;
  selected = piece;
  for (const p of pieces) p.element.classList.toggle("active", p === piece);
  get("note").textContent = "Selected • " + piece.name;
}

function movePiece(dx,dy) {
  const x = selected.x + dx;
  const y = selected.y + dy;
  if (x < 0 || y < 0 || x >= 6 || y >= 6) return;
  if (pieces.some(p => p.x === x && p.y === y)) return;
  selected.x = x;
  selected.y = y;
  selected.element.style.left = x * 100 / 6 + "%";
  selected.element.style.top = y * 100 / 6 + "%";
  checkPlacement();
}

function rotatePiece() {
  selected.turn = (selected.turn + 1) % 4;
  selected.element.style.rotate = selected.turn * 90 + "deg";
  checkPlacement();
}

function checkPlacement() {
  moves++;
  const p = selected;
  // A rectangle repeats after two turns. Other outlines repeat after four.
  const period = shapes[p.name][2];
  if (p.x === p.tx && p.y === p.ty && (p.turn - p.goal) % period === 0) {
    p.locked = true;
    p.element.disabled = true;
    p.element.className = "piece locked";
    const next = pieces.find(other => !other.locked);
    if (next) selectPiece(next);
  }
  updateScore();
  checkLevelCompletion();
}

function updateScore() {
  const previous = levels.slice(0,level).flat().length;
  score = 100 * (previous + pieces.filter(p => p.locked).length);
  get("stats").textContent = "Moves " + moves + "  ·  Score " + score;
}

function checkLevelCompletion() {
  if (!pieces.every(p => p.locked)) return;
  playing = false;
  const final = level === levels.length - 1;
  get("controls").hidden = true;
  get("go").hidden = false;
  get("go").textContent = final ? "Play Again" : "Next Level";
  get("note").textContent = (final ? "All shapes locked! Final score " + score : "Level complete!") + bestText();
}

// Fewest moves per level, kept in this browser when storage is available.
function bestText() {
  const key = "shapelock.best." + level;
  let best = moves;
  try {
    const saved = Number(localStorage.getItem(key));
    if (saved > 0 && saved < best) best = saved;
    localStorage.setItem(key, best);
  } catch {
    return "";
  }
  return " Best for this level: " + best + " moves.";
}

function loadLevel(index) {
  level = index;
  moves = 0;
  playing = true;
  pieces = createPieces();
  drawBoard();
  selectPiece(pieces[0]);
  updateScore();
  get("level").textContent = "Level " + (level + 1) + " / " + levels.length;
  get("controls").hidden = false;
  get("go").hidden = true;
}

function restartLevel() {
  loadLevel(level);
}

function initializeGame() {
  level = 0;
  pieces = createPieces();
  drawBoard();
  let nextLevel = 0;
  get("go").onclick = () => {
    loadLevel(nextLevel);
    nextLevel = (level + 1) % levels.length;
  };
  get("reset").onclick = restartLevel;
  const actions = {
    ArrowUp: () => movePiece(0,-1), ArrowDown: () => movePiece(0,1),
    ArrowLeft: () => movePiece(-1,0), ArrowRight: () => movePiece(1,0),
    r: rotatePiece
  };
  document.querySelectorAll("[data-key]").forEach(button => {
    button.onclick = () => { if (playing) actions[button.dataset.key](); };
  });
  document.addEventListener("keydown", event => {
    const key = event.key === "R" ? "r" : event.key;
    if (playing && Object.hasOwn(actions,key) && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      actions[key]();
    }
  });
}
initializeGame();
