const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const SIZE = 10;
let CELL = 36;
let BOARD_PX = CELL * SIZE;

function resize() {
  const w = Math.min(window.innerWidth - 20, 420);
  CELL = Math.floor(w / SIZE);
  BOARD_PX = CELL * SIZE;
  canvas.width = BOARD_PX;
  canvas.height = BOARD_PX + CELL * 3;
}
resize();
window.addEventListener("resize", resize);

let grid = Array.from({ length: SIZE }, () =>
  Array.from({ length: SIZE }, () => null)
);

let score = 0;
let best = localStorage.getItem("best") || 0;
document.getElementById("best").innerText = "Best: " + best;

const COLORS = ["#ff5252", "#ffd740", "#69f0ae", "#ff80ab"];
const SHAPES = [
  [[0,0],[1,0],[2,0]],
  [[0,0],[0,1],[1,0],[1,1]],
  [[0,0],[1,0],[2,0],[1,1]],
  [[0,0],[1,0],[2,0],[3,0]],
  [[0,0],[0,1],[0,2]],
  [[0,0],[1,0],[1,1]]
];

let pieces = [];
let dragging = null;
let offset = { x:0, y:0 };
let pointer = { x:0, y:0 };

function spawnPieces() {
  pieces = [];
  for (let i=0;i<3;i++) {
    pieces.push({
      shape: SHAPES[Math.floor(Math.random()*SHAPES.length)],
      color: COLORS[Math.floor(Math.random()*COLORS.length)],
      x: CELL + i * CELL * 3,
      y: BOARD_PX + CELL
    });
  }
}

function drawGrid() {
  for (let y=0;y<SIZE;y++) {
    for (let x=0;x<SIZE;x++) {
      ctx.fillStyle = grid[y][x]?.color || "#1565c0";
      ctx.fillRect(x*CELL, y*CELL, CELL-2, CELL-2);
    }
  }
}

function drawPiece(p, alpha=1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = p.color;
  p.shape.forEach(([x,y])=>{
    ctx.fillRect(p.x + x*CELL, p.y + y*CELL, CELL-2, CELL-2);
  });
  ctx.globalAlpha = 1;
}

function canPlace(p, gx, gy) {
  return p.shape.every(([x,y])=>{
    const nx = gx + x;
    const ny = gy + y;
    return nx>=0 && ny>=0 && nx<SIZE && ny<SIZE && !grid[ny][nx];
  });
}

function placePiece(p, gx, gy) {
  p.shape.forEach(([x,y])=>{
    grid[gy+y][gx+x] = { color: p.color };
  });
}

function clearLines() {
  let cleared = 0;

  for (let y=0;y<SIZE;y++) {
    if (grid[y].every(c=>c)) {
      grid[y].fill(null);
      cleared++;
    }
  }

  for (let x=0;x<SIZE;x++) {
    if (grid.every(r=>r[x])) {
      grid.forEach(r=>r[x]=null);
      cleared++;
    }
  }

  if (cleared) {
    score += cleared * cleared * 100;
    showText(`COMBO x${cleared}`);
  }
}

function showText(text) {
  const el = document.getElementById("floating-text");
  el.innerText = text;
  el.style.animation = "none";
  el.offsetHeight;
  el.style.animation = null;
}

function getPointer(e) {
  const r = canvas.getBoundingClientRect();
  const t = e.touches ? e.touches[0] : e;
  return {
    x: t.clientX - r.left,
    y: t.clientY - r.top
  };
}

function start(e) {
  pointer = getPointer(e);
  pieces.forEach(p=>{
    p.shape.forEach(([x,y])=>{
      const px = p.x + x*CELL;
      const py = p.y + y*CELL;
      if (
        pointer.x>px && pointer.x<px+CELL &&
        pointer.y>py && pointer.y<py+CELL
      ) {
        dragging = p;
        offset.x = pointer.x - p.x;
        offset.y = pointer.y - p.y;
      }
    });
  });
}

function move(e) {
  if (!dragging) return;
  pointer = getPointer(e);
  dragging.x = pointer.x - offset.x;
  dragging.y = pointer.y - offset.y;
}

function end() {
  if (!dragging) return;

  const gx = Math.round(dragging.x / CELL);
  const gy = Math.round(dragging.y / CELL);

  if (canPlace(dragging, gx, gy)) {
    placePiece(dragging, gx, gy);
    clearLines();
    score += 10;
    pieces = pieces.filter(p=>p!==dragging);
    if (!pieces.length) spawnPieces();
  }

  dragging = null;
}

canvas.addEventListener("mousedown", start);
canvas.addEventListener("mousemove", move);
canvas.addEventListener("mouseup", end);

canvas.addEventListener("touchstart", start);
canvas.addEventListener("touchmove", move);
canvas.addEventListener("touchend", end);

function loop() {
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawGrid();

  pieces.forEach(p=>{
    drawPiece(p, p===dragging?0.7:1);
  });

  document.getElementById("score").innerText = "Score: " + score;

  if (score > best) {
    best = score;
    age.setItem("best", best);
    document.getElementById("best").innerText = "Best: " + best;
  }

  requestAnimationFrame(loop);
}

spawnPieces();
loop(); localStor