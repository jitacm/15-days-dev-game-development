"use strict";

const themes = {
  fruits: ["🍎", "🍌", "🍇", "🍉", "🍓", "🍍", "🥝", "🍒"],
  space: ["🚀", "🪐", "👽", "🛸", "☄️", "🌙", "⭐", "🛰️"],
};

let currentTheme = "fruits";
let symbols = themes[currentTheme];

const board = document.querySelector("#board");
const action = document.querySelector("#action");
const themeSelect = document.querySelector("#theme");
const result = document.querySelector("dialog");
const mismatchDelay = 800;

let cards = [];
let firstCard = null;
let secondCard = null;
let moves = 0;
let matchedPairs = 0;
let isProcessing = false;
let isGameActive = false;
let mismatchTimer = null;

function initializeGame() {
  // Listen on the board once. Replacing the cards won't add extra listeners.
  board.addEventListener("click", (event) => {
    const button = event.target.closest(".card");
    if (button) flipCard(cards[Number(button.dataset.id)]);
  });

  action.addEventListener("click", () => {
    if (isGameActive) restartGame();
    else startGame();
  });

  themeSelect.addEventListener("change", () => {
    currentTheme = themeSelect.value;
    symbols = themes[currentTheme];
    if (isGameActive) {
      restartGame();
    } else {
      cards = createCards();
      renderBoard();
    }
  });

  document.querySelector("#again").addEventListener("click", restartGame);
  result.addEventListener("cancel", (event) => event.preventDefault());

  cards = createCards();
  renderBoard();
}

function startGame() {
  // A pending mismatch belongs to the old board only.
  clearTimeout(mismatchTimer);
  mismatchTimer = null;
  resetSelection();
  moves = 0;
  matchedPairs = 0;
  isGameActive = true;
  if (result.open) result.close();
  cards = createCards();
  renderBoard();
  updateMoves();
  updateMatchedPairs();
  action.textContent = "Restart Game";
  action.classList.add("restart");
}

function restartGame() {
  startGame();
}

function createCards() {
  const deck = [...symbols, ...symbols];
  shuffleCards(deck);
  return deck.map((symbol, id) => ({
    id,
    symbol,
    isFlipped: false,
    isMatched: false,
  }));
}

function shuffleCards(deck) {
  // Fisher-Yates: fill each remaining slot from the end, including itself.
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
}

function renderBoard() {
  board.replaceChildren();
  for (const card of cards) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "card";
    button.dataset.id = card.id;
    button.innerHTML = `
      <span class="inner" aria-hidden="true">
        <span class="face back">?</span>
        <span class="face front"></span>
      </span>
    `;
    button.querySelector(".front").textContent = card.symbol;
    board.append(button);
    updateCard(card);
  }
}

function updateCard(card) {
  const button = board.children[card.id];
  button.classList.toggle("revealed", card.isFlipped);
  button.classList.toggle("matched", card.isMatched);
  button.disabled = !isGameActive || card.isMatched;
  const face = card.isFlipped ? card.symbol : "Hidden";
  const status = card.isMatched ? ", matched" : "";
  button.setAttribute("aria-label", `Card ${card.id + 1}, ${face}${status}`);
}

function flipCard(card) {
  if (!isGameActive || isProcessing || card.isFlipped || card.isMatched) return;
  card.isFlipped = true;
  updateCard(card);
  if (!firstCard) {
    firstCard = card;
    return;
  }
  secondCard = card;
  isProcessing = true;
  moves++;
  updateMoves();
  checkMatch();
}

function checkMatch() {
  if (firstCard.symbol === secondCard.symbol) handleMatch();
  else handleMismatch();
}

function handleMatch() {
  for (const card of [firstCard, secondCard]) {
    card.isMatched = true;
    updateCard(card);
  }
  matchedPairs++;
  updateMatchedPairs();
  resetSelection();
  checkGameCompletion();
}

function handleMismatch() {
  // Keep the selection locked until both cards are hidden again.
  mismatchTimer = setTimeout(() => {
    for (const card of [firstCard, secondCard]) {
      card.isFlipped = false;
      updateCard(card);
    }
    mismatchTimer = null;
    resetSelection();
  }, mismatchDelay);
}

function resetSelection() {
  firstCard = null;
  secondCard = null;
  isProcessing = false;
}

function updateMoves() {
  document.querySelector("#moves").textContent = moves;
}

function updateMatchedPairs() {
  document.querySelector("#pairs").textContent = `${matchedPairs}/${symbols.length}`;
}

function checkGameCompletion() {
  if (matchedPairs === symbols.length) {
    isGameActive = false;
    showGameOver();
  }
}

function showGameOver() {
  document.querySelector("#total").textContent = moves;
  result.showModal();
}

initializeGame();