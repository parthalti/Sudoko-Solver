let solving = false, paused = false, speed = 50, steps = 0, backtracks = 0;
let startTime, timerInterval;
let sudokuBoard, sudokuOriginal;

sudokuBoard = [
  [5,3,0,0,7,0,0,0,0],
  [6,0,0,1,9,5,0,0,0],
  [0,9,8,0,0,0,0,6,0],
  [8,0,0,0,6,0,0,0,3],
  [4,0,0,8,0,3,0,0,1],
  [7,0,0,0,2,0,0,0,6],
  [0,6,0,0,0,0,2,8,0],
  [0,0,0,4,1,9,0,0,5],
  [0,0,0,0,8,0,0,7,9]
];
sudokuOriginal = JSON.parse(JSON.stringify(sudokuBoard));

function renderSudoku() {
  const board = document.getElementById("sudoku-board");
  board.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      const cell = document.createElement("div");
      cell.className = "sudoku-cell";
      if (sudokuOriginal[i][j] !== 0) cell.classList.add("fixed");
      cell.textContent = sudokuBoard[i][j] || "";
      cell.id = `cell-${i}-${j}`;
      board.appendChild(cell);
    }
  }
}

function updateSpeed(value) {
  speed = value;
  document.getElementById("speed-label").textContent = value;
}

function resetStats() {
  steps = 0;
  backtracks = 0;
  document.getElementById("steps").textContent = 0;
  document.getElementById("backtracks").textContent = 0;
  document.getElementById("time").textContent = "0.0";
  clearInterval(timerInterval);
}

function startTimer() {
  startTime = Date.now();
  timerInterval = setInterval(() => {
    document.getElementById("time").textContent = ((Date.now() - startTime) / 1000).toFixed(1);
  }, 100);
}

function stopTimer() {
  clearInterval(timerInterval);
}

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function startSolving() {
  if (solving) return;
  solving = true;
  paused = false;
  resetStats();
  startTimer();
  await solveSudoku();
  solving = false;
  stopTimer();
}

function pauseSolving() { paused = !paused; }

function resetPuzzle() {
  solving = false; paused = false;
  stopTimer();
  sudokuBoard = JSON.parse(JSON.stringify(sudokuOriginal));
  renderSudoku();
  resetStats();
}

function generateRandom() {
  if (solving) return;
  sudokuBoard = Array.from({ length: 9 }, () => Array(9).fill(0));
  for (let i = 0; i < 20; i++) {
    const r = Math.floor(Math.random() * 9);
    const c = Math.floor(Math.random() * 9);
    const n = Math.floor(Math.random() * 9) + 1;
    if (isValidSudoku(r, c, n)) sudokuBoard[r][c] = n;
  }
  sudokuOriginal = JSON.parse(JSON.stringify(sudokuBoard));
  renderSudoku();
  resetStats();
}

function isValidSudoku(r, c, n) {
  for (let i = 0; i < 9; i++)
    if (sudokuBoard[r][i] === n || sudokuBoard[i][c] === n) return false;
  const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
  for (let i = br; i < br + 3; i++)
    for (let j = bc; j < bc + 3; j++)
      if (sudokuBoard[i][j] === n) return false;
  return true;
}

async function solveSudoku() {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (sudokuBoard[r][c] === 0) {
        for (let n = 1; n <= 9; n++) {
          while (paused) await sleep(100);
          if (isValidSudoku(r, c, n)) {
            sudokuBoard[r][c] = n;
            const cell = document.getElementById(`cell-${r}-${c}`);
            cell.textContent = n;
            cell.className = "sudoku-cell trying";
            steps++;
            document.getElementById("steps").textContent = steps;
            await sleep(speed);
            if (await solveSudoku()) {
              cell.className = "sudoku-cell success";
              return true;
            }
            sudokuBoard[r][c] = 0;
            cell.textContent = "";
            cell.className = "sudoku-cell backtrack";
            backtracks++;
            document.getElementById("backtracks").textContent = backtracks;
            await sleep(speed);
            cell.className = "sudoku-cell";
          }
        }
        return false;
      }
    }
  }
  return true;
}
renderSudoku();