const $ = (id) => { return document.getElementById(id)}
const boardDom = $("board")
const btnsDom = Array.from(document.querySelectorAll(".btn"))
const btnsCountDom = Array.from(document.querySelectorAll(".btn-count"))

const boardArr = Array.from({length: 9}).map(r => Array.from({length: 9}, (_, i) => i + 1))
let state = {
    difficulty: "Easy",
    initial: [],
    solution: [],
    board: [],
    notes: [],
    selected: null,
    notesMode: false,
    highlightConflicts: true,
    mistakes: 0,
    maxMistakes: 3,
    hintsLeft: 3,
    history: [],
    seconds: 0,
    timerId: null,
    paused: false,
    gameOver: false
}

const difficulty = {
    Easy: 40,
    Medium: 34,
    Hard: 29,
    Expert: 25
}
function buildBoard() {
    boardDom.innerHTML = "";
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const cell = document.createElement("button")
            cell.classList.add("cell")
            if (r === 2 || r === 5) cell.classList.add("box-bottom")
            if (c === 8) cell.classList.add("board-r")
            if (r === 8) cell.classList.add("board-b")
            cell.dataset.r = r;
            cell.dataset.c = c;
            cell.setAttribute("role", "cell")
            cell.addEventListener("click", () => selectCell(r, c))
            boardDom.appendChild(cell)
        }
    }
}
function selectCell(r, c) {
    if (state.paused || state.gameOver) return;
    state.selected = {r, c}
    renderBoard()
}

function hasConflict(r, c) {
    const val = state.board[r][c]
    if (val === 0) return false;
    for (let i = 0; i < 9; i++) {
        if (i !== c && state.board[r][i] === val) return true;
        if (i !== r && state.board[i][c] === val) return true;
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
            const rr = br + dr, cc = bc + dc;
            if ((rr !== r || cc !== c) && state.board[rr][cc] === val) return true;
        }
    }
    return false;
}

function renderBoard() {
    const sel = state.selected;
    const selVal = sel ? state.board[sel.r][sel.c] : 0;
    const cells = boardArr.children;
    for (let r = 0)
}