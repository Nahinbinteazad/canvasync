const SIZE = 20;
const TOTAL = SIZE * SIZE;
const EMPTY = "#000000";
const GAME_TIME = 120;

// Canvas
const targetCanvas = document.getElementById("targetCanvas");
const playerCanvas = document.getElementById("playerCanvas");

targetCanvas.width = SIZE;
targetCanvas.height = SIZE;
playerCanvas.width = SIZE;
playerCanvas.height = SIZE;

const tctx = targetCanvas.getContext("2d");
const pctx = playerCanvas.getContext("2d");

// UI
const colorPicker = document.getElementById("colorPicker");
const brushSizeSelect = document.getElementById("brushSize");
const eraserBtn = document.getElementById("eraserBtn");
const restartBtn = document.getElementById("restartBtn");
const checkBtn = document.getElementById("checkBtn");
const message = document.getElementById("message");
const timerText = document.getElementById("timer");

// State
let board = new Array(TOTAL).fill(EMPTY);
let target = [];
let drawing = false;
let isEraser = false;
let timeLeft = GAME_TIME;
let timer = null;
let gameRunning = true;

// ---------------- DRAW ----------------
function draw(ctx, board) {
  for (let i = 0; i < TOTAL; i++) {
    ctx.fillStyle = board[i];
    ctx.fillRect(i % SIZE, Math.floor(i / SIZE), 1, 1);
  }
}

// ---------------- TARGET HELPERS ----------------
function emptyTarget() {
  return new Array(TOTAL).fill(EMPTY);
}

// ---------------- DESIGNS ----------------
function squareShape() {
  const t = emptyTarget();
  for (let y = 8; y <= 11; y++) {
    for (let x = 8; x <= 11; x++) {
      t[y * SIZE + x] = "#ff0000";
    }
  }
  return t;
}

function plusShape() {
  const t = emptyTarget();
  for (let i = 6; i <= 13; i++) {
    t[10 * SIZE + i] = "#00ff00";
    t[i * SIZE + 10] = "#00ff00";
  }
  return t;
}

function heartShape() {
  const t = emptyTarget();
  const p = [
    [7,8],[8,8],[11,8],[12,8],
    [6,9],[9,9],[10,9],[13,9],
    [7,10],[12,10],
    [8,11],[11,11],
    [9,12],[10,12]
  ];
  p.forEach(([x,y]) => t[y * SIZE + x] = "#ff0000");
  return t;
}

function starShape() {
  const t = emptyTarget();
  const p = [
    [10,6],
    [9,7],[10,7],[11,7],
    [8,8],[10,8],[12,8],
    [7,9],[10,9],[13,9],
    [8,10],[9,10],[10,10],[11,10],[12,10]
  ];
  p.forEach(([x,y]) => t[y * SIZE + x] = "#ffff00");
  return t;
}

function diamondShape() {
  const t = emptyTarget();
  const p = [
    [10,6],
    [9,7],[11,7],
    [8,8],[12,8],
    [9,9],[11,9],
    [10,10]
  ];
  p.forEach(([x,y]) => t[y * SIZE + x] = "#00ffff");
  return t;
}

function treeShape() {
  const t = emptyTarget();
  for (let y = 6; y <= 9; y++) {
    for (let x = 8; x <= 12; x++) {
      t[y * SIZE + x] = "#00aa00";
    }
  }
  for (let y = 10; y <= 13; y++) {
    t[y * SIZE + 10] = "#8b4513";
  }
  return t;
}

function smileyShape() {
  const t = emptyTarget();
  const p = [
    [8,8],[12,8],
    [9,11],[10,12],[11,11]
  ];
  p.forEach(([x,y]) => t[y * SIZE + x] = "#ffff00");
  return t;
}

function arrowShape() {
  const t = emptyTarget();
  const p = [
    [10,6],
    [9,7],[10,7],[11,7],
    [10,8],
    [10,9],
    [10,10]
  ];
  p.forEach(([x,y]) => t[y * SIZE + x] = "#ff8800");
  return t;
}

function letterLShape() {
  const t = emptyTarget();
  for (let y = 6; y <= 12; y++) {
    t[y * SIZE + 8] = "#ffffff";
  }
  for (let x = 8; x <= 12; x++) {
    t[12 * SIZE + x] = "#ffffff";
  }
  return t;
}

function letterTShape() {
  const t = emptyTarget();
  for (let x = 7; x <= 13; x++) {
    t[6 * SIZE + x] = "#ffffff";
  }
  for (let y = 6; y <= 12; y++) {
    t[y * SIZE + 10] = "#ffffff";
  }
  return t;
}

// ---------------- RANDOM TARGET ----------------
function generateTarget() {
  const shapes = [
    squareShape,
    plusShape,
    heartShape,
    starShape,
    diamondShape,
    treeShape,
    smileyShape,
    arrowShape,
    letterLShape,
    letterTShape
  ];
  return shapes[Math.floor(Math.random() * shapes.length)]();
}

// ---------------- NORMALIZE ----------------
function normalize(board) {
  let coords = [];
  for (let i = 0; i < TOTAL; i++) {
    if (board[i] !== EMPTY) {
      coords.push([i % SIZE, Math.floor(i / SIZE)]);
    }
  }
  if (!coords.length) return [];

  const minX = Math.min(...coords.map(p => p[0]));
  const minY = Math.min(...coords.map(p => p[1]));

  return coords.map(p => [p[0] - minX, p[1] - minY].join(","));
}

// ---------------- CHECK RESULT ----------------
function checkResult() {
  if (!gameRunning) return;

  const pShape = normalize(board);
  const tShape = normalize(target);

  if (pShape.length !== tShape.length) {
    message.innerText = "Design does not match";
    return;
  }

  if (!pShape.every(p => tShape.includes(p))) {
    message.innerText = "Design does not match";
    return;
  }

  for (let i = 0; i < TOTAL; i++) {
    if (target[i] !== EMPTY && board[i] !== target[i]) {
      message.innerText = "Design matched but color is not same";
      return;
    }
  }

  message.innerText = "Perfect Match";
  stopTimer();
}

// ---------------- TIMER ----------------
function startTimer() {
  clearInterval(timer);
  timeLeft = GAME_TIME;
  timerText.innerText = "Time: " + timeLeft;

  timer = setInterval(() => {
    timeLeft--;
    timerText.innerText = "Time: " + timeLeft;
    if (timeLeft <= 0) {
      message.innerText = "Time Over";
      stopTimer();
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timer);
  gameRunning = false;
}

// ---------------- RESTART ----------------
function restartGame() {
  board.fill(EMPTY);
  target = generateTarget();
  message.innerText = "";
  gameRunning = true;
  draw(tctx, target);
  draw(pctx, board);
  startTimer();
}

// ---------------- PAINT ----------------
playerCanvas.onmousedown = () => drawing = true;
playerCanvas.onmousemove = e => {
  if (!drawing || !gameRunning) return;

  const rect = playerCanvas.getBoundingClientRect();
  const x = Math.floor((e.clientX - rect.left) / (rect.width / SIZE));
  const y = Math.floor((e.clientY - rect.top) / (rect.height / SIZE));

  const size = parseInt(brushSizeSelect.value);
  const color = isEraser ? EMPTY : colorPicker.value;

  for (let dy = 0; dy < size; dy++) {
    for (let dx = 0; dx < size; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < SIZE && ny < SIZE) {
        board[ny * SIZE + nx] = color;
      }
    }
  }
  draw(pctx, board);
};

window.onmouseup = () => drawing = false;

// ---------------- BUTTONS ----------------
eraserBtn.onclick = () => isEraser = !isEraser;
restartBtn.onclick = restartGame;
checkBtn.onclick = checkResult;

// ---------------- INIT ----------------
restartGame();
