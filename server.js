const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static("public"));

// ======================
// PIXEL MATCH MULTIPLAYER
// ======================

const SIZE = 20;
const TOTAL = SIZE * SIZE;
const EMPTY = "#000000";

let board1 = new Array(TOTAL).fill(EMPTY);
let board2 = new Array(TOTAL).fill(EMPTY);
let target = new Array(TOTAL).fill(EMPTY);

let gameRunning = false;
let timer = 120;
let timerInterval;

// Predefined target shapes
function generateTarget() {
  const t = new Array(TOTAL).fill(EMPTY);
  const shapes = ["heart","square","tree","flower","bee","face","house","star","moon","bird"];
  const chosen = shapes[Math.floor(Math.random() * shapes.length)];

  if(chosen==="heart"){
    const RED="#ff0000";
    const pixels=[[5,6],[6,6],[8,6],[9,6],[4,7],[5,7],[6,7],[7,7],[8,7],[9,7],[10,7],[5,8],[6,8],[7,8],[8,8],[9,8],[6,9],[7,9],[8,9],[7,10]];
    pixels.forEach(([x,y])=>t[y*SIZE+x]=RED);
  }
  else if(chosen==="square"){
    const BLUE="#0000ff"; for(let y=6;y<=13;y++) for(let x=6;x<=13;x++) t[y*SIZE+x]=BLUE;
  }
  else if(chosen==="tree"){
    const GREEN="#00aa00"; const BROWN="#8b4513";
    for(let y=4;y<=9;y++) for(let x=8;x<=12;x++) t[y*SIZE+x]=GREEN;
    for(let y=10;y<=13;y++) for(let x=9;x<=11;x++) t[y*SIZE+x]=BROWN;
  }
  else if(chosen==="flower"){
    const PINK="#ff69b4"; const YELLOW="#ffff00";
    t[9*SIZE+9]=YELLOW; t[8*SIZE+9]=PINK; t[10*SIZE+9]=PINK; t[9*SIZE+8]=PINK; t[9*SIZE+10]=PINK;
  }
  else if(chosen==="bee"){
    const Y="#ffff00"; const B="#000000";
    const pixels=[[9,6],[10,6],[11,6],[8,7],[9,7],[10,7],[11,7],[12,7],[9,8],[10,8],[11,8]];
    pixels.forEach(([x,y],i)=> t[y*SIZE+x]=i%2===0?Y:B);
  }
  else if(chosen==="face"){
    const SKIN="#ffe0bd"; const B="#000000";
    for(let y=6;y<=13;y++) for(let x=6;x<=13;x++) t[y*SIZE+x]=SKIN;
    t[8*SIZE+8]=B; t[8*SIZE+11]=B; t[11*SIZE+8]=B; t[11*SIZE+9]=B; t[11*SIZE+10]=B;
  }
  else if(chosen==="house"){
    const B="#8b4513"; const R="#ff0000";
    for(let y=10;y<=13;y++) for(let x=8;x<=12;x++) t[y*SIZE+x]=B;
    t[9*SIZE+9]=R; t[9*SIZE+10]=R; t[9*SIZE+11]=R;
  }
  else if(chosen==="star"){
    const Y="#ffff00"; const pixels=[[9,5],[10,5],[8,6],[9,6],[10,6],[11,6],[7,7],[8,7],[9,7],[10,7],[11,7],[12,7],[9,8],[10,8],[9,9]];
    pixels.forEach(([x,y])=>t[y*SIZE+x]=Y);
  }
  else if(chosen==="moon"){
    const Y="#ffff00"; const pixels=[[10,6],[11,6],[12,7],[12,8],[11,9],[10,9],[9,8],[9,7]];
    pixels.forEach(([x,y])=>t[y*SIZE+x]=Y);
  }
  else if(chosen==="bird"){
    const B="#0000ff"; const O="#ffa500";
    t[8*SIZE+8]=B; t[8*SIZE+9]=B; t[8*SIZE+10]=B; t[9*SIZE+9]=O;
  }

  return t;
}

// Reset boards and timer
function resetPixelGame() {
  board1.fill(EMPTY);
  board2.fill(EMPTY);
  target = generateTarget();
  timer = 120;
  gameRunning = true;
}

// Timer function
function startTimer(pixelIO) {
  clearInterval(timerInterval);
  timerInterval = setInterval(()=>{
    timer--;
    pixelIO.emit("timer_update", timer);
    if(timer<=0) finishPixelGame(pixelIO);
  },1000);
}

// Calculate score based on color match
function calculateScore(board){
  let score=0;
  for(let i=0;i<TOTAL;i++){
    if(target[i]==="#000000" || board[i]==="#000000") continue;
    if(target[i]===board[i]) score+=10;
  }
  return score;
}

// Finish game
function finishPixelGame(pixelIO){
  clearInterval(timerInterval);
  gameRunning=false;
  const scores={player1: calculateScore(board1), player2: calculateScore(board2)};
  let result="Draw!";
  if(scores.player1>scores.player2) result="Player 1 Wins!";
  else if(scores.player2>scores.player1) result="Player 2 Wins!";

  pixelIO.emit("finish_game",{board1,board2,target,scores,result});
}

// ======================
// PIXEL NAMESPACE
// ======================
const pixelIO = io.of("/pixel");

pixelIO.on("connection", socket=>{
  console.log("Pixel client connected:", socket.id);

  socket.emit("update_boards",{board1,board2});
  socket.emit("update_target",target);
  socket.emit("timer_update",timer);

  // When a player draws
  socket.on("pixel_change",({player,index,color})=>{
    if(player==="player1") board1[index]=color;
    else board2[index]=color;
    pixelIO.emit("update_boards",{board1,board2});
  });

  // Start / restart game
  socket.on("reset_game",()=>{
    resetPixelGame();
    pixelIO.emit("update_boards",{board1,board2});
    pixelIO.emit("update_target",target);
    startTimer(pixelIO);
  });

  // Finish game manually
  socket.on("finish_game",()=> finishPixelGame(pixelIO));

  socket.on("disconnect",()=>console.log("Pixel client disconnected:",socket.id));
});

// ======================
// DRAW & GUESS (keep untouched)
// ======================
const guessIO = io.of("/guess");

let round = 1;
let drawer = "";
let players = {};
let scoresGuess = {};

guessIO.on("connection", socket => {
  console.log("Guess client connected:", socket.id);

  socket.on("register_player",(name)=>{
    players[socket.id]=name;
    scoresGuess[name]=0;
    if(!drawer) drawer=name;
    guessIO.emit("state",{round,drawer,scores:scoresGuess});
  });

  socket.on("pixel_change_guess",({x,y,color})=>{
    socket.broadcast.emit("pixel_change_guess",{x,y,color});
  });

  socket.on("guess_submitted",({guess,guesser})=>{
    guessIO.emit("show_confirmation",{guess,guesser});
  });

  socket.on("confirm_result",({correct,guesser})=>{
    if(correct) scoresGuess[guesser]+=10;
    else scoresGuess[guesser]-=10;
    round++;
    const playerNames = Object.values(players);
    if(round===6 && playerNames.length===2) drawer=playerNames.find(n=>n!==drawer);
    if(round>10){ guessIO.emit("game_over",scoresGuess); return; }
    guessIO.emit("state",{round,drawer,scores:scoresGuess});
  });

  socket.on("disconnect",()=>{
    const name=players[socket.id];
    delete players[socket.id]; delete scoresGuess[name];
    if(drawer===name){ const rem=Object.values(players); drawer=rem[0]||""; }
    guessIO.emit("state",{round,drawer,scores:scoresGuess});
  });
});

http.listen(3000,()=>console.log("Server running on port 3000"));
