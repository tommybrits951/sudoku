const boardDom = document.querySelector("#board");
const btnsDom = Array.from(document.querySelectorAll(".btn"));
const countsDom = Array.from(document.querySelectorAll(".btn-count"));
const diffSelect = document.querySelector("#difficulty");
const timer = document.querySelector("#timer");
const undoBtn = document.querySelector("#undoBtn");
const eraseBtn = document.querySelector("#eraseBtn");
const hintBtn = document.querySelector("#hintBtn");

let board = Array.from({ length: 9 }, () => Array(9).fill(0));
let solution = [];
let domArr = [];
let history = [];
let selected = null;
let chosen = null;
let mistakes = 0;
let maxMistakes = 3;
let paused = false;
let gameOver = false;
let seconds = 0;
let difficulty = "Easy";

const difficulties = {
  Easy: 42,
  Medium: 34,
  Hard: 28,
  Expert: 24,
};
timer.textContent = "Time:" + " " + format(seconds);

function resetGame() {
  board = Array.from({ length: 9 }, () => Array(9).fill(0));
  solution = [];
  domArr = [];
  history = [];
  selected = null;
  chosen = null;
  mistakes = 0;
  maxMistakes = 3;
  paused = false;
  gameOver = false;
  seconds = 0;
}

function format(total) {
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

function startTimer() {
  let x = 0;
  setInterval(() => {
    x++;
    seconds = x;
    timer.textContent = "Time:" + " " + format(seconds);
  }, 1000);
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function isValid(board, r, c, num) {
  for (let i = 0; i < 9; i++) {
    if (board[r][i] === num) return false;
    if (board[i][c] === num) return false;
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        const br = r - Math.floor(r % 3) + Math.floor(i / 3);
        const bc = c - (c % 3) + (i % 3);
        if (board[br][bc] === num) return false;
      }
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
    const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const num of nums) {
      if (isValid(grid, r, c, num)) {
        grid[r][c] = num;
        if (place(pos + 1)) return true;
        grid[r][c] = 0;
      }
    }
    return false;
  }
  place(0);
  return grid;
}


function recount() {
  countsDom.map((c) => (c.innerText = 9));
}

function placeClues(count, solution) {
  let arr = Array.from({ length: 9 }, () => Array(9).fill(0));
  recount();
  for (let i = 0; i < count; i++) {
    const num1 = Math.floor(Math.random() * 9);
    const num2 = Math.floor(Math.random() * 9);
    if (arr[num1][num2] === 0) {
      arr[num1][num2] = solution[num1][num2];
      countsDom[solution[num1][num2] - 1].innerText =
        parseInt(countsDom[solution[num1][num2] - 1].innerText) - 1;
    } else {
      i--;
    }
  }
  return arr;
}

function createBoard(board) {
  boardDom.innerHTML = "";
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement("button");
      cell.classList.add("cell");
      if (r === 2 || r === 5) cell.classList.add("box-b");
      if (c === 2 || c === 5) cell.classList.add("box-r");
      if (parseInt(board[r][c]) !== 0) {
        cell.textContent = board[r][c];
      }
      boardDom.append(cell);   
    }
  }
  return Array.from(boardDom.children)
}


solution = createSolution();
board = placeClues(difficulties[difficulty], solution);

const cells = createBoard(board)
console.log(cells)
cells.forEach((c) => {
  c.addEventListener("click", () => {
    const val = c.textContent
    for (let i = 0; i < cells.length; i++) {
      cells[i].style["background-color"] = "white"
    }
    if (val !== 0) {
      c.style["background-color"] = "blue"
      for (let i = 0; i < cells.length; i++) {
        if (cells[i].textContent === val) {
          cells[i].style["background-color"] = "blue"
        }
      }
      c.style["background-color"] = "lightblue"
    }
  })
})

btnsDom.map((b) => {
  b.addEventListener("click", (e) => {
    const { value } = e.target;
    if (selected !== null) {
      const r = Math.floor(selected / 9);
      const c = selected % 9;
      board[r][c] = value;
      if (board[r][c] !== solution[r][c]) {
        mistakes++;
        domArr.classList.toggle("wrong");
      }
    }
  });
});

diffSelect.addEventListener("change", (e) => {
  const { value } = e.target;
  resetGame();
  difficulty = value;
  solution = createSolution();
  board = placeClues(difficulties[difficulty], solution);
  createBoard(board);
});
