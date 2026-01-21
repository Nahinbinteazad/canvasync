const SIZE = 20;
const TOTAL = SIZE * SIZE;
const MAX_CHANCES = 3;

const LEVELS = {
  easy: 6,
  medium: 10,
  hard: 15
};

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
canvas.width = SIZE;
canvas.height = SIZE;

let memoryCells = [];
let clicked = new Set();
let chancesLeft = MAX_CHANCES;
let score = 0;
let showPhase = true;
let gameOver = false;

const message = document.getElementById("message");
const retryBtn = document.getElementById("retryBtn");
const livesEl = document.getElementById("lives");
const scoreEl = document.getElementById("score");
const difficulty = document.getElementById("difficulty");

function updateUI() {
  livesEl.textContent = "❤️".repeat(chancesLeft);
  scoreEl.textContent = "Score: " + score;
}

function drawGrid() {
  ctx.strokeStyle = "#222";
  ctx.lineWidth = 0.02;
  for (let i = 0; i <= SIZE; i++) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, SIZE);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(SIZE, i);
    ctx.stroke();
  }
}

function initGame() {
  memoryCells = [];
  clicked.clear();
  chancesLeft = MAX_CHANCES;
  showPhase = true;
  gameOver = false;

  const count = LEVELS[difficulty.value];
  message.textContent = "Memorize the highlighted pixels!";
  updateUI();

  while (memoryCells.length < count) {
    const r = Math.floor(Math.random() * TOTAL);
    if (!memoryCells.includes(r)) memoryCells.push(r);
  }

  ctx.clearRect(0, 0, SIZE, SIZE);
  memoryCells.forEach(i => {
    ctx.fillStyle = "#00ffff";
    ctx.fillRect(i % SIZE, Math.floor(i / SIZE), 1, 1);
  });
  drawGrid();

  setTimeout(() => {
    ctx.clearRect(0, 0, SIZE, SIZE);
    drawGrid();
    showPhase = false;
    message.textContent = "Now select the correct pixels!";
  }, 1500);
}

canvas.addEventListener("click", e => {
  if (showPhase || gameOver) return;

  const rect = canvas.getBoundingClientRect();
  const scale = SIZE / rect.width;
  const x = Math.floor((e.clientX - rect.left) * scale);
  const y = Math.floor((e.clientY - rect.top) * scale);
  const idx = y * SIZE + x;

  if (clicked.has(idx)) return;

  if (!memoryCells.includes(idx)) {
    chancesLeft--;
    updateUI();

    if (chancesLeft === 0) {
      message.textContent = "Game Over!";
      gameOver = true;
    } else {
      message.textContent = "Wrong! Try again.";
    }
    return;
  }

  clicked.add(idx);
  ctx.fillStyle = "#00ff00";
  ctx.fillRect(x, y, 1, 1);
  drawGrid();

  if (clicked.size === memoryCells.length) {
    score += 10;
    localStorage.setItem("memoryScore", score);
    message.textContent = "Perfect! You win!";
    gameOver = true;
    updateUI();
  }
});

retryBtn.onclick = initGame;
initGame();
