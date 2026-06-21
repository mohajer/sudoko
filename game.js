const DIFFICULTY = { easy: 40, medium: 50, hard: 58 };

let solution = [];
let puzzle = [];
let userGrid = [];
let fixed = [];
let selected = null;

const boardEl = document.getElementById("board");
const messageEl = document.getElementById("message");
const difficultyEl = document.getElementById("difficulty");

function createEmptyGrid() {
  return Array.from({ length: 9 }, () => Array(9).fill(0));
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function isValid(grid, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (grid[row][i] === num || grid[i][col] === num) return false;
  }
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) {
      if (grid[r][c] === num) return false;
    }
  }
  return true;
}

function fillGrid(grid) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] !== 0) continue;
      const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      for (const num of nums) {
        if (isValid(grid, row, col, num)) {
          grid[row][col] = num;
          if (fillGrid(grid)) return true;
          grid[row][col] = 0;
        }
      }
      return false;
    }
  }
  return true;
}

function generateSolution() {
  const grid = createEmptyGrid();
  fillGrid(grid);
  return grid;
}

function makePuzzle(solved, cellsToRemove) {
  const grid = solved.map((row) => [...row]);
  const positions = shuffle(
    Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9), i % 9])
  );

  let removed = 0;
  for (const [row, col] of positions) {
    if (removed >= cellsToRemove) break;
    grid[row][col] = 0;
    removed++;
  }
  return grid;
}

function setMessage(text, type = "") {
  messageEl.textContent = text;
  messageEl.className = "message" + (type ? ` ${type}` : "");
}

function renderBoard() {
  boardEl.innerHTML = "";
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.row = row;
      cell.dataset.col = col;

      const value = userGrid[row][col];
      if (value) cell.textContent = value;

      if (fixed[row][col]) {
        cell.classList.add("fixed");
      } else {
        cell.addEventListener("click", () => selectCell(row, col));
      }

      if (selected && selected[0] === row && selected[1] === col) {
        cell.classList.add("selected");
      } else if (
        selected &&
        (selected[0] === row ||
          selected[1] === col ||
          (Math.floor(selected[0] / 3) === Math.floor(row / 3) &&
            Math.floor(selected[1] / 3) === Math.floor(col / 3)))
      ) {
        cell.classList.add("highlight");
      }

      if (!fixed[row][col] && value && !isValidPlacement(userGrid, row, col, value)) {
        cell.classList.add("error");
      }

      boardEl.appendChild(cell);
    }
  }
}

function isValidPlacement(grid, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (i !== col && grid[row][i] === num) return false;
    if (i !== row && grid[i][col] === num) return false;
  }
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) {
      if ((r !== row || c !== col) && grid[r][c] === num) return false;
    }
  }
  return true;
}

function selectCell(row, col) {
  if (fixed[row][col]) return;
  selected = [row, col];
  renderBoard();
}

function setCellValue(num) {
  if (!selected) {
    setMessage("Select a cell first.", "info");
    return;
  }
  const [row, col] = selected;
  if (fixed[row][col]) return;

  userGrid[row][col] = num;
  renderBoard();

  if (isBoardComplete() && isBoardCorrect()) {
    setMessage("You solved it! 🎉", "success");
  } else {
    setMessage("");
  }
}

function isBoardComplete() {
  return userGrid.every((row) => row.every((n) => n !== 0));
}

function isBoardCorrect() {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (userGrid[row][col] !== solution[row][col]) return false;
    }
  }
  return true;
}

function checkBoard() {
  let hasError = false;
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const val = userGrid[row][col];
      if (val && !isValidPlacement(userGrid, row, col, val)) {
        hasError = true;
      }
    }
  }

  if (isBoardComplete() && isBoardCorrect()) {
    setMessage("Perfect! Puzzle solved!", "success");
  } else if (hasError) {
    setMessage("Some numbers conflict. Check the red cells.", "error");
  } else if (isBoardComplete()) {
    setMessage("Board is full but not correct yet.", "error");
  } else {
    setMessage("No conflicts so far. Keep going!", "info");
  }
  renderBoard();
}

function giveHint() {
  const empty = [];
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (!fixed[row][col] && userGrid[row][col] === 0) {
        empty.push([row, col]);
      }
    }
  }

  if (empty.length === 0) {
    setMessage("No empty cells left.", "info");
    return;
  }

  const [row, col] = empty[Math.floor(Math.random() * empty.length)];
  userGrid[row][col] = solution[row][col];
  selected = [row, col];
  setMessage(`Hint placed at row ${row + 1}, col ${col + 1}.`, "info");
  renderBoard();

  if (isBoardComplete() && isBoardCorrect()) {
    setMessage("You solved it! 🎉", "success");
  }
}

function newGame() {
  const difficulty = difficultyEl.value;
  solution = generateSolution();
  puzzle = makePuzzle(solution, DIFFICULTY[difficulty]);
  userGrid = puzzle.map((row) => [...row]);
  fixed = puzzle.map((row) => row.map((n) => n !== 0));
  selected = null;
  setMessage("New game started. Good luck!", "info");
  renderBoard();
}

document.getElementById("new-game").addEventListener("click", newGame);
document.getElementById("check").addEventListener("click", checkBoard);
document.getElementById("hint").addEventListener("click", giveHint);

document.querySelectorAll(".num").forEach((btn) => {
  btn.addEventListener("click", () => setCellValue(Number(btn.dataset.num)));
});

document.addEventListener("keydown", (e) => {
  if (e.key >= "1" && e.key <= "9") {
    setCellValue(Number(e.key));
  } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
    setCellValue(0);
  } else if (e.key.startsWith("Arrow")) {
    if (!selected) {
      selected = [0, 0];
    } else {
      let [row, col] = selected;
      if (e.key === "ArrowUp") row = Math.max(0, row - 1);
      if (e.key === "ArrowDown") row = Math.min(8, row + 1);
      if (e.key === "ArrowLeft") col = Math.max(0, col - 1);
      if (e.key === "ArrowRight") col = Math.min(8, col + 1);
      selected = [row, col];
    }
    renderBoard();
    e.preventDefault();
  }
});

newGame();
