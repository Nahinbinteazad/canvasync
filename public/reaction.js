const SIZE = 20;
const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
canvas.width = SIZE;
canvas.height = SIZE;

const MAX_CHANCES = 3;

const LEVELS = {
  easy: { interval: 2000, pixelSize: 3 },
  medium: { interval: 1200, pixelSize: 2 },
  hard: { interval: 700, pixelSize: 1 }
};

let lives = MAX_CHANCES;
let score = 0;
let currentPixel = null;
let timeout;
let gameOver = false;

const livesEl = document.getElementById("lives");
const scoreEl = document.getElementById("score");
const message = document.getElementById("message");
const retryBtn = document.getElementById("retryBtn");
const difficulty = document.getElementById("difficulty");

// Draw grid
function drawGrid() {
  ctx.clearRect(0, 0, SIZE, SIZE);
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

// Update hearts and score
function updateUI() {
  livesEl.textContent = "❤️".repeat(lives);
  scoreEl.textContent = "Score: " + score;
}

// Pick a random pixel to light up
function lightPixel() {
  if (gameOver) return;

  const { interval, pixelSize } = LEVELS[difficulty.value];
  const x = Math.floor(Math.random() * SIZE);
  const y = Math.floor(Math.random() * SIZE);

  currentPixel = { x, y, size: pixelSize };
  drawGrid();

  ctx.fillStyle = "#ffff00";
  ctx.fillRect(x, y, pixelSize, pixelSize);

  timeout = setTimeout(() => {
    missPixel();
  }, interval);
}

// Called when player misses clicking in time
function missPixel() {
  lives--;
  updateUI();
  message.textContent = `Missed! Lives left: ${lives}`;
  drawGrid();

  if (lives <= 0) {
    message.textContent = `Game Over! Final Score: ${score}`;
    gameOver = true;
    return;
  }

  // Next pixel
  setTimeout(lightPixel, 500);
}

// Handle click
canvas.addEventListener("click", e => {
  if (gameOver || !currentPixel) return;

  const rect = canvas.getBoundingClientRect();
  const scale = SIZE / rect.width;
  const x = Math.floor((e.clientX - rect.left) * scale);
  const y = Math.floor((e.clientY - rect.top) * scale);

  const px = currentPixel.x;
  const py = currentPixel.y;
  const ps = currentPixel.size;

  if (x >= px && x < px + ps && y >= py && y < py + ps) {
    score++;
    updateUI();
    message.textContent = "Nice! Click the next pixel.";
    clearTimeout(timeout);
    drawGrid();
    setTimeout(lightPixel, 300);
  } else {
    missPixel();
  }
});

retryBtn.onclick = () => {
  lives = MAX_CHANCES;
  score = 0;
  gameOver = false;
  message.textContent = "Click the highlighted pixel!";
  updateUI();
  drawGrid();
  lightPixel();
};

// Initialize
updateUI();
drawGrid();
setTimeout(lightPixel, 1000);
