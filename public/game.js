const socket = io("/pixel");

const SIZE = 20;         // logical board size
const CANVAS_SIZE = 400; // visible canvas size
const TOTAL = SIZE * SIZE;
const EMPTY = "#000000";

const board1Canvas = document.getElementById("board1");
const board2Canvas = document.getElementById("board2");
const targetCanvas = document.getElementById("targetCanvas");

board1Canvas.width = CANVAS_SIZE; board1Canvas.height = CANVAS_SIZE;
board2Canvas.width = CANVAS_SIZE; board2Canvas.height = CANVAS_SIZE;
targetCanvas.width = CANVAS_SIZE; targetCanvas.height = CANVAS_SIZE;

const ctx1 = board1Canvas.getContext("2d");
const ctx2 = board2Canvas.getContext("2d");
const targetCtx = targetCanvas.getContext("2d");

const color1 = document.getElementById("color1");
const color2 = document.getElementById("color2");
const brush1 = document.getElementById("brush1");
const brush2 = document.getElementById("brush2");
const eraser1 = document.getElementById("eraser1");
const eraser2 = document.getElementById("eraser2");
const startBtn = document.getElementById("startBtn");
const finishBtn = document.getElementById("finishBtn");
const resultText = document.getElementById("result");
const timerText = document.getElementById("timer");

let eraseMode1 = false, eraseMode2 = false;
let board1 = new Array(TOTAL).fill(EMPTY);
let board2 = new Array(TOTAL).fill(EMPTY);
let target = new Array(TOTAL).fill(EMPTY);
let gameRunning = false;

// Draw board scaled
function draw(ctx, board){
  const cellSize = CANVAS_SIZE / SIZE;
  ctx.clearRect(0,0,CANVAS_SIZE,CANVAS_SIZE);
  for(let i=0;i<TOTAL;i++){
    ctx.fillStyle = board[i];
    const x = (i % SIZE) * cellSize;
    const y = Math.floor(i / SIZE) * cellSize;
    ctx.fillRect(x, y, cellSize, cellSize);
  }
}
//paint
function paint(e, canvas, board, player, picker, eraseMode, brush){
  if(!gameRunning) return;

  const rect = canvas.getBoundingClientRect();
  const cellSize = CANVAS_SIZE / SIZE;

  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const x = Math.floor((e.clientX - rect.left) * scaleX / cellSize);
  const y = Math.floor((e.clientY - rect.top) * scaleY / cellSize);

  const brushSize = parseInt(brush.value);
  const color = eraseMode ? EMPTY : picker.value;

  for(let dy=0; dy<brushSize; dy++){
    for(let dx=0; dx<brushSize; dx++){
      const px = x + dx;
      const py = y + dy;
      if(px<0||py<0||px>=SIZE||py>=SIZE) continue;
      const index = py*SIZE + px;
      board[index] = color;
      socket.emit("pixel_change",{player,index,color});
    }
  }

  draw(player==="player1"?ctx1:ctx2,board);
}
// Mouse events
let d1=false,d2=false;
board1Canvas.onmousedown = e=>{ d1=true; paint(e,board1Canvas,board1,"player1",color1,eraseMode1,brush1); };
board1Canvas.onmousemove = e=> d1 && paint(e,board1Canvas,board1,"player1",color1,eraseMode1,brush1);

board2Canvas.onmousedown = e=>{ d2=true; paint(e,board2Canvas,board2,"player2",color2,eraseMode2,brush2); };
board2Canvas.onmousemove = e=> d2 && paint(e,board2Canvas,board2,"player2",color2,eraseMode2,brush2);

window.onmouseup = ()=>{ d1=d2=false; };

// Erasers
eraser1.onclick = ()=> eraseMode1=!eraseMode1;
eraser2.onclick = ()=> eraseMode2=!eraseMode2;

// Socket listeners
socket.on("update_boards", data=>{
  board1 = data.board1; board2 = data.board2;
  draw(ctx1,board1); draw(ctx2,board2);
});
socket.on("update_target", t=>{
  target = t; draw(targetCtx,target);
});
socket.on("timer_update", t => timerText.innerText = "Time: "+t);
socket.on("finish_game", ({board1:b1, board2:b2, target:t, scores, result})=>{
  board1=b1; board2=b2; target=t;
  draw(ctx1,board1); draw(ctx2,board2); draw(targetCtx,target);
  resultText.innerHTML = `<span style="color:#ff0000; font-weight:bold; font-size:1.2em;">${result}</span>`;
});

// Buttons
startBtn.onclick = ()=>{
  socket.emit("reset_game");
  gameRunning = true;
  resultText.innerText = "";
};
finishBtn.onclick = ()=>{
  socket.emit("finish_game");
  gameRunning = false;
};
