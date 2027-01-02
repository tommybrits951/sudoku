const boardDom = document.querySelector("#board");
const btnsDom = Array.from(document.querySelectorAll(".btn"));
const countsDom = Array.from(document.querySelectorAll(".btn-count"));
const diffSelect = document.querySelector("#difficulty");
const timer = document.querySelector("#timer");
const undoBtn = document.querySelector("#undoBtn");
const eraseBtn = document.querySelector("#eraseBtn");
const hintBtn = document.querySelector("#hintBtn");
const messageDom = document.querySelector("#message");

let board = Array.from({ length: 9 }, () => Array(9).fill(0));
let solution = [];
let given = Array.from({ length: 9 }, () => Array(9).fill(false));
let domArr = [];
let history = [];
let selected = null;
let mistakes = 0;
let maxMistakes = 3;
let gameOver = false;
let won = false;
let seconds = 0;
let intervalId = null;
let difficulty = "Easy";

const difficulties = {
  Easy: 42,
  Medium: 34,
  Hard: 28,
  Expert: 24,
};

function copyGrid(grid) {
  return grid.map((row) => [...row]);
}

function format(total) {
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

function updateTimer() {
  timer.textContent = "Time: " + format(seconds);
}

function startTimer() {
  if (intervalId !== null) clearInterval(intervalId);
  intervalId = setInterval(() => {
    if (gameOver || won) return;
    seconds++;
    updateTimer();
  }, 1000);
}

function setMessage(text) {
  messageDom.textContent = text;
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function isValid(grid, r, c, num) {
  for (let i = 0; i < 9; i++) {
    if (grid[r][i] === num) return false;
    if (grid[i][c] === num) return false;
  }
  const br = r - (r % 3);
  const bc = c - (c % 3);
  for (let dr = 0; dr < 3; dr++) {
    for (let dc = 0; dc < 3; dc++) {
      if (grid[br + dr][bc + dc] === num) return false;
    }
  }
  return true;
}

function createSolution() {
  const grid = Array.from({ length: 9 }, () => Array(9).fill(0));
  function place(pos) {
    if (pos === 81) return true;
    const r = Math.floor(pos / 9);
    const c = pos % 9;
    if (grid[r][c] !== 0) return place(pos + 1);
    const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const num of nums) {
      if (isValid(grid, r, c, num)) {
        grid[r][c] = num;
        if (place(pos + 1)) return true;
      }
    }
    grid[r][c] = 0;
    return false;
  }
  place(0);
  return grid;
}

function placeClues(count, sol) {
  const cells = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) cells.push([r, c]);
  }
  shuffle(cells);
  const grid = Array.from({ length: 9 }, () => Array(9).fill(0));
  for (let i = 0; i < count && i < cells.length; i++) {
    const [r, c] = cells[i];
    grid[r][c] = sol[r][c];
  }
  return grid;
}

function resetGame() {
  board = Array.from({ length: 9 }, () => Array(9).fill(0));
  solution = createSolution();
  given = Array.from({ length: 9 }, () => Array(9).fill(false));
  history = [];
  selected = null;
  mistakes = 0;
  maxMistakes = 3;
  gameOver = false;
  won = false;
  seconds = 0;
}

function newGame() {
  resetGame();
  board = placeClues(difficulties[difficulty], solution);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      given[r][c] = board[r][c] !== 0;
    }
  }
  createBoard();
  setMessage("");
  updateTimer();
  startTimer();
}

function createBoard() {
  boardDom.innerHTML = "";
  domArr = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement("button");
      cell.classList.add("cell");
      if (r === 2 || r === 5) cell.classList.add("box-b");
      if (c === 2 || c === 5) cell.classList.add("box-r");
      cell.dataset.r = r;
      cell.dataset.c = c;
      cell.addEventListener("click", () => select(r, c));
      boardDom.append(cell);
      domArr.push(cell);
    }
  }
  render();
}

function render() {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = domArr[r * 9 + c];
      const val = board[r][c];
      cell.textContent = val === 0 ? "" : String(val);
      cell.classList.toggle("given", given[r][c]);
      cell.classList.toggle("wrong", val !== 0 && val !== solution[r][c]);
      cell.classList.toggle("correct", val !== 0 && val === solution[r][c] && !given[r][c]);
      cell.classList.toggle("selected", selected !== null && selected.r === r && selected.c === c);
    }
  }
  applyHighlights();
  updateCounts();
}

function applyHighlights() {
  const active = selected !== null ? board[selected.r][selected.c] : 0;
  for (let i = 0; i < domArr.length; i++) {
    const cell = domArr[i];
    const r = Math.floor(i / 9);
    const c = i % 9;
    const same =
      selected !== null &&
      (r === selected.r ||
        c === selected.c ||
        (Math.floor(r / 3) === Math.floor(selected.r / 3) &&
          Math.floor(c / 3) === Math.floor(selected.c / 3)));
    const sameValue = active !== 0 && board[r][c] === active;
    cell.classList.toggle("highlight", same && !cell.classList.contains("selected"));
    cell.classList.toggle("same-value", sameValue);
  }
}

function updateCounts() {
  const totals = Array(10).fill(0);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] !== 0) totals[board[r][c]]++;
    }
  }
  btnsDom.forEach((btn, i) => {
    const remaining = Math.max(0, 9 - totals[i + 1]);
    countsDom[i].textContent = remaining;
    btn.disabled = remaining === 0;
  });
}

function select(r, c) {
  selected = { r, c };
  render();
}

function pushHistory() {
  history.push({
    board: copyGrid(board),
    mistakes: mistakes,
  });
}

function placeNumber(num) {
  if (selected === null || gameOver || won) return;
  const { r, c } = selected;
  if (given[r][c]) return;
  if (board[r][c] === num) return;
  pushHistory();
  board[r][c] = num;
  if (num !== solution[r][c]) {
    mistakes++;
  }
  render();
  checkState();
}

function erase() {
  if (selected === null || gameOver || won) return;
  const { r, c } = selected;
  if (given[r][c] || board[r][c] === 0) return;
  pushHistory();
  board[r][c] = 0;
  render();
  checkState();
}

function hint() {
  if (gameOver || won) return;
  let target = null;
  if (selected !== null && !given[selected.r][selected.c] && board[selected.r][selected.c] !== solution[selected.r][selected.c]) {
    target = { r: selected.r, c: selected.c };
  } else {
    const empties = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] !== solution[r][c]) empties.push({ r, c });
      }
    }
    if (empties.length === 0) return;
    target = empties[Math.floor(Math.random() * empties.length)];
  }
  pushHistory();
  board[target.r][target.c] = solution[target.r][target.c];
  selected = { r: target.r, c: target.c };
  render();
  checkState();
}

function undo() {
  if (history.length === 0 || won || gameOver) return;
  const snap = history.pop();
  board = copyGrid(snap.board);
  mistakes = snap.mistakes;
  render();
  checkState();
}

function checkState() {
  if (mistakes >= maxMistakes) {
    gameOver = true;
    setMessage("Game over");
    return;
  }
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] !== solution[r][c]) return;
    }
  }
  won = true;
  setMessage("You won in " + format(seconds));
}

btnsDom.forEach((b) => {
  b.addEventListener("click", () => placeNumber(parseInt(b.value, 10)));
});

document.addEventListener("keydown", (e) => {
  if (e.key >= "1" && e.key <= "9") placeNumber(parseInt(e.key, 10));
  if (e.key === "Backspace" || e.key === "Delete") erase();
});

diffSelect.addEventListener("change", (e) => {
  difficulty = e.target.value;
  newGame();
});
undoBtn.addEventListener("click", () => undo());
eraseBtn.addEventListener("click", () => erase());
hintBtn.addEventListener("click", () => hint());

updateTimer();
newGame();
