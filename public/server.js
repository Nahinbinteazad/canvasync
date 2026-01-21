const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static("public"));

let board1 = new Array(400).fill("#000000");
let board2 = new Array(400).fill("#000000");

io.on("connection", (socket) => {
  socket.emit("update_boards", { board1, board2 });

  socket.on("pixel_change", (data) => {
    if (data.player === "player1") {
      board1[data.index] = data.color;
    }
    if (data.player === "player2") {
      board2[data.index] = data.color;
    }
    io.emit("update_boards", { board1, board2 });
  });

  socket.on("reset_game", () => {
    board1 = new Array(400).fill("#000000");
    board2 = new Array(400).fill("#000000");
    io.emit("update_boards", { board1, board2 });
  });
});

 /* ======================
     DRAW & GUESS GAME
  ====================== */
let round = 1;
let drawer = "player1";
let scores = { player1: 0, player2: 0 };

io.on("connection", (socket) => {

  socket.emit("state", { round, drawer, scores });

  socket.on("submit_guess", ({ guesser, guess }) => {
    io.emit("guess_made", { guesser, guess });
  });

  socket.on("confirm", ({ correct, guesser }) => {
    if (correct) scores[guesser] += 10;
    else scores[guesser] -= 10;

    round++;

    if (round === 6) drawer = "player2";

    if (round > 10) {
      io.emit("game_over", scores);
      return;
    }

    io.emit("state", { round, drawer, scores });
  });
});

http.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
