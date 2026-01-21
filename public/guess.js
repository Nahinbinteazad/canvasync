const socket = io("/guess");

// ====== CANVAS SETUP ======
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const roundText = document.getElementById("roundText");
const roleText = document.getElementById("roleText");
const message = document.getElementById("message");

const colorPicker = document.getElementById("colorPicker");
const eraserBtn = document.getElementById("eraserBtn");

const guessSection = document.getElementById("guessSection");
const guessInput = document.getElementById("guessInput");
const submitGuess = document.getElementById("submitGuess");

const confirmSection = document.getElementById("confirmSection");
const guessText = document.getElementById("guessText");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");

const score1 = document.getElementById("score1");
const score2 = document.getElementById("score2");

const GRID = 21;
const CELL = 20;

// ====== PLAYER INFO ======
let playerName = prompt("Enter your name");
let drawer = "";
let drawing = false;
let drawColor = "#ff0000";
let gameOver = false;

// ====== GRID DRAWING ======
function drawGrid() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#222";
  for (let i = 0; i <= GRID; i++) {
    ctx.beginPath();
    ctx.moveTo(i * CELL, 0);
    ctx.lineTo(i * CELL, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * CELL);
    ctx.lineTo(canvas.width, i * CELL);
    ctx.stroke();
  }
}

// Draw empty grid initially
drawGrid();

// ====== TOOLS ======
colorPicker.onchange = e => drawColor = e.target.value;
eraserBtn.onclick = () => drawColor = "#111";

// ====== REGISTER PLAYER ======
socket.emit("register_player", playerName);

// ====== DRAWING LOGIC ======
canvas.addEventListener("mousedown", () => {
  if (playerName !== drawer || gameOver) return;
  drawing = true;
});

canvas.addEventListener("mouseup", () => drawing = false);

canvas.addEventListener("mousemove", (e) => {
  if (!drawing || playerName !== drawer || gameOver) return;

  const x = Math.floor(e.offsetX / CELL) * CELL;
  const y = Math.floor(e.offsetY / CELL) * CELL;

  // Draw locally
  ctx.fillStyle = drawColor;
  ctx.fillRect(x, y, CELL, CELL);

  // Send to server for other player
  socket.emit("pixel_change_guess", { x, y, color: drawColor });
});

// Listen for pixels drawn by other player
socket.on("pixel_change_guess", ({ x, y, color }) => {
  if (gameOver) return;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, CELL, CELL);
});

// ====== GAME STATE ======
socket.on("state", ({ round: r, drawer: d, scores: s }) => {
  drawer = d;

  drawGrid(); // clear canvas for new round

  roundText.innerText = `Round ${r} / 10`;
  roleText.innerText =
    playerName === drawer ? "You are Drawing" : "You are Guessing";

  guessSection.style.display = playerName === drawer ? "none" : "block";
  confirmSection.style.display = "none";
  message.innerText = "";
  guessInput.value = "";

  const playerNames = Object.keys(s);
  score1.innerText = `${playerNames[0]}: ${s[playerNames[0]]}`;
  score2.innerText = `${playerNames[1]}: ${s[playerNames[1]]}`;
});

// ====== GUESS SUBMISSION ======
submitGuess.onclick = () => {
  if (gameOver) return;
  const guess = guessInput.value.trim();
  if (!guess) return;

  socket.emit("guess_submitted", { guess, guesser: playerName });
  message.innerText = "Guess submitted. Waiting for confirmation...";
};

// ====== CONFIRMATION BY DRAWER ======
socket.on("show_confirmation", ({ guess, guesser }) => {
  if (playerName !== drawer || gameOver) return;

  confirmSection.style.display = "block";
  guessText.innerText = `Player guessed: "${guess}"`;

  yesBtn.onclick = () => {
    socket.emit("confirm_result", { correct: true, guesser });
    message.innerText = "Correct!";
    confirmSection.style.display = "none";
  };

  noBtn.onclick = () => {
    socket.emit("confirm_result", { correct: false, guesser });
    message.innerText = "Wrong!";
    confirmSection.style.display = "none";
  };
});

// ====== GAME OVER ======
socket.on("game_over", (finalScores) => {
  gameOver = true;

  // Determine winner
  const names = Object.keys(finalScores);
  let resultText = "Draw!";
  let color = "#888";

  if (finalScores[names[0]] > finalScores[names[1]]) {
    resultText = `${names[0]} Wins! 🏆`;
    color = "#4CAF50";
  } else if (finalScores[names[1]] > finalScores[names[0]]) {
    resultText = `${names[1]} Wins! 🏆`;
    color = "#4CAF50";
  }

  // Fancy popup
  const popup = document.createElement("div");
  popup.style.position = "fixed";
  popup.style.top = "50%";
  popup.style.left = "50%";
  popup.style.transform = "translate(-50%, -50%)";
  popup.style.padding = "30px";
  popup.style.background = color;
  popup.style.color = "#fff";
  popup.style.fontSize = "32px";
  popup.style.fontWeight = "bold";
  popup.style.borderRadius = "20px";
  popup.style.textAlign = "center";
  popup.style.boxShadow = "0 0 20px rgba(0,0,0,0.5)";
  popup.innerText = `Game Over!\n${resultText}`;
  document.body.appendChild(popup);

  // Disable canvas and inputs
  canvas.style.pointerEvents = "none";
  guessInput.disabled = true;
  submitGuess.disabled = true;

  // Redirect both players to home page after 5 seconds
  setTimeout(() => {
    window.location.href = "index.html";
  }, 5000);
});
