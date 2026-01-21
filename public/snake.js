const SIZE = 20;
const SPEED = { easy: 200, medium: 140, hard: 90 };

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
canvas.width = SIZE;
canvas.height = SIZE;

let snake, dir, food, interval;
let chancesLeft = 3;
let score = 0;

const livesEl = document.getElementById("lives");
const scoreEl = document.getElementById("score");
const difficulty = document.getElementById("difficulty");
const message = document.getElementById("message");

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
  snake = [{ x: 10, y: 10 }];
  dir = { x: 1, y: 0 };
  food = rand();
  chancesLeft = 3;
  score = 0;
  updateUI();

  clearInterval(interval);
  interval = setInterval(update, SPEED[difficulty.value]);
}

function rand() {
  return {
    x: Math.floor(Math.random() * SIZE),
    y: Math.floor(Math.random() * SIZE)
  };
}

function update() {
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  if (
    head.x < 0 || head.y < 0 ||
    head.x >= SIZE || head.y >= SIZE ||
    snake.some(p => p.x === head.x && p.y === head.y)
  ) {
    chancesLeft--;
    updateUI();

    if (chancesLeft === 0) {
      message.textContent = "Game Over!";
      clearInterval(interval);
      return;
    }
    snake = [{ x: 10, y: 10 }];
    dir = { x: 1, y: 0 };
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 5;
    food = rand();
    updateUI();
  } else {
    snake.pop();
  }

  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.fillStyle = "#ff0000";
  ctx.fillRect(food.x, food.y, 1, 1);

  ctx.fillStyle = "#00ff00";
  snake.forEach(p => ctx.fillRect(p.x, p.y, 1, 1));
  drawGrid();
}

function setDir(x, y) {
  dir = { x, y };
}

document.getElementById("retryBtn").onclick = initGame;
document.addEventListener("keydown", e => {
  if (e.key === "ArrowUp") setDir(0, -1);
  if (e.key === "ArrowDown") setDir(0, 1);
  if (e.key === "ArrowLeft") setDir(-1, 0);
  if (e.key === "ArrowRight") setDir(1, 0);
});

initGame();
