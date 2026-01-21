const SIZE = 20;
const TOTAL = SIZE * SIZE;
const ENEMY_COUNT = 12;
const MAX_CHANCES = 3;

const EMPTY = "#000000";
const SAFE = "#00ff00";
const ENEMY = "#ff0000";
const GRID = "#222222";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

canvas.width = SIZE;
canvas.height = SIZE;

let board = new Array(TOTAL).fill(EMPTY);
let enemySpots = [];
let gameOver = false;
let chancesLeft = MAX_CHANCES;

const message = document.getElementById("message");
const retryBtn = document.getElementById("retryBtn");

/* ======================
   INITIALIZE GAME
====================== */
function initGame() {
  board.fill(EMPTY);
  enemySpots = [];
  gameOver = false;
  chancesLeft = MAX_CHANCES;

  message.textContent = "Pick a pixel carefully… You have 3 chances.";
  retryBtn.disabled = true;

  while (enemySpots.length < ENEMY_COUNT) {
    const pos = Math.floor(Math.random() * TOTAL);
    if (!enemySpots.includes(pos)) {
      enemySpots.push(pos);
    }
  }

  drawBoard();
}

/* ======================
   DRAW BOARD
====================== */
function drawBoard() {
  ctx.clearRect(0, 0, SIZE, SIZE);

  for (let i = 0; i < TOTAL; i++) {
    ctx.fillStyle = board[i];
    ctx.fillRect(i % SIZE, Math.floor(i / SIZE), 1, 1);
  }

  drawGrid();
}

/* ======================
   GRID
====================== */
function drawGrid() {
  ctx.strokeStyle = GRID;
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

/* ======================
   CLICK HANDLER
====================== */
canvas.addEventListener("click", (e) => {
  if (gameOver) return;

  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const x = Math.floor((e.clientX - rect.left) * scaleX);
  const y = Math.floor((e.clientY - rect.top) * scaleY);
  const index = y * SIZE + x;

  if (board[index] !== EMPTY) return;

  // Enemy hit
  if (enemySpots.includes(index)) {
    chancesLeft--;

    if (chancesLeft === 0) {
      revealEnemies();
      message.textContent = "GAME OVER! You used all your chances.";
      gameOver = true;
      retryBtn.disabled = false;
      return;
    } else {
      message.textContent =
        `You just hit an enemy. Now you have only ${chancesLeft} chance(s) left.`;
      return;
    }
  }

  // Safe click
  board[index] = SAFE;
  drawBoard();

  if (checkWin()) {
    message.textContent = "You have successfully completed the game!";
    gameOver = true;
    retryBtn.disabled = false;
  } else {
    message.textContent = `You are safe! Chances left: ${chancesLeft}`;
  }
});

/* ======================
   WIN CHECK
====================== */
function checkWin() {
  let safeClicked = 0;

  for (let i = 0; i < TOTAL; i++) {
    if (board[i] === SAFE) safeClicked++;
  }

  return safeClicked === TOTAL - ENEMY_COUNT;
}

/* ======================
   REVEAL ENEMIES
====================== */
function revealEnemies() {
  enemySpots.forEach((i) => {
    board[i] = ENEMY;
  });
  drawBoard();
}

/* ======================
   RETRY
====================== */
retryBtn.addEventListener("click", initGame);

/* ======================
   START
====================== */
initGame();
