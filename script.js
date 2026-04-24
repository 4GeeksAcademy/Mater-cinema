const TOTAL_ROWS = 8;
const TOTAL_COLS = 10;

function initializeRoom() {
  return Array.from({ length: TOTAL_ROWS }, () =>
    Array.from({ length: TOTAL_COLS }, () => 0),
  );
}

function reserveSeat(matrix, row, col) {
  const rowExists = row >= 0 && row < matrix.length;
  const colExists = rowExists && col >= 0 && col < matrix[row].length;
  const displayRow = row + 1;
  const displayCol = col + 1;

  if (!rowExists || !colExists) {
    return `Invalid seat coordinates: (${displayRow}, ${displayCol})`;
  }

  if (matrix[row][col] === 1) {
    return `Seat (${displayRow}, ${displayCol}) is already occupied`;
  }

  matrix[row][col] = 1;
  return `Seat (${displayRow}, ${displayCol}) reserved successfully`;
}

function getSeatCounts(matrix) {
  let occupied = 0;
  let available = 0;

  for (let row = 0; row < matrix.length; row += 1) {
    for (let col = 0; col < matrix[row].length; col += 1) {
      if (matrix[row][col] === 1) {
        occupied += 1;
      } else {
        available += 1;
      }
    }
  }

  return [available, occupied];
}

function findAdjacentSeats(matrix) {
  for (let row = 0; row < matrix.length; row += 1) {
    for (let col = 0; col < matrix[row].length - 1; col += 1) {
      if (matrix[row][col] === 0 && matrix[row][col + 1] === 0) {
        return [
          [row, col],
          [row, col + 1],
        ];
      }
    }
  }

  return "No adjacent seats found";
}

function getAllAdjacentSeats(matrix) {
  const matches = [];

  for (let row = 0; row < matrix.length; row += 1) {
    for (let col = 0; col < matrix[row].length - 1; col += 1) {
      if (matrix[row][col] === 0 && matrix[row][col + 1] === 0) {
        matches.push([
          [row, col],
          [row, col + 1],
        ]);
      }
    }
  }

  return matches;
}

function createColumnHeaderCell(label) {
  const cell = document.createElement("div");
  cell.className = "text-center text-xs font-semibold text-slate-400";
  cell.textContent = String(label);
  return cell;
}

function createRowLabelCell(label) {
  const cell = document.createElement("div");
  cell.className = "flex items-center justify-center text-xs font-semibold text-slate-400";
  cell.textContent = String(label);
  return cell;
}

function isSeatHighlighted(highlightedSeats, row, col) {
  for (let index = 0; index < highlightedSeats.length; index += 1) {
    const [highlightedRow, highlightedCol] = highlightedSeats[index];
    if (highlightedRow === row && highlightedCol === col) {
      return true;
    }
  }

  return false;
}

function createSeatButton(row, col, seatValue, highlightedSeats) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.row = String(row);
  button.dataset.col = String(col);
  const highlighted = isSeatHighlighted(highlightedSeats, row, col);
  button.className =
    "h-9 rounded-md text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-cyan-300 " +
    (seatValue === 0
      ? "bg-sky-400 text-sky-950 hover:bg-sky-300"
      : "cursor-not-allowed bg-fuchsia-600 text-fuchsia-50") +
    (highlighted
      ? " bg-amber-300 text-amber-950 ring-2 ring-amber-200 ring-offset-2 ring-offset-slate-900 animate-pulse"
      : "");
  button.textContent = seatValue === 0 ? "L" : "X";
  button.disabled = seatValue === 1;
  return button;
}

const room = initializeRoom();

const seatGrid = document.getElementById("seatGrid");
const seatCounts = document.getElementById("seatCounts");
const statusMessage = document.getElementById("statusMessage");
const previousAdjacentButton = document.getElementById("previousAdjacentButton");
const findAdjacentButton = document.getElementById("findAdjacentButton");
const resetButton = document.getElementById("resetButton");
let highlightedSeats = [];
let adjacentMatchIndex = -1;

function setStatus(message) {
  statusMessage.textContent = message;
}

function renderCounts() {
  const [available, occupied] = getSeatCounts(room);
  const adjacentCount = getAllAdjacentSeats(room).length;
  seatCounts.textContent = `Available: ${available} | Occupied: ${occupied} | Adjacent pairs: ${adjacentCount}`;
}

function selectAdjacentMatch(step) {
  const allAdjacent = getAllAdjacentSeats(room);

  if (allAdjacent.length === 0) {
    highlightedSeats = [];
    adjacentMatchIndex = -1;
    setStatus("No adjacent seats found");
    renderRoom();
    return;
  }

  if (adjacentMatchIndex === -1) {
    adjacentMatchIndex = step > 0 ? 0 : allAdjacent.length - 1;
  } else {
    adjacentMatchIndex = (adjacentMatchIndex + step + allAdjacent.length) % allAdjacent.length;
  }

  highlightedSeats = allAdjacent[adjacentMatchIndex];
  renderRoom();
  const [[rowA, colA], [rowB, colB]] = highlightedSeats;
  setStatus(
    `Adjacent seats found at (${rowA + 1}, ${colA + 1}) and (${rowB + 1}, ${colB + 1}) [${adjacentMatchIndex + 1}/${allAdjacent.length}]`,
  );
}

function renderRoom() {
  seatGrid.innerHTML = "";

  seatGrid.appendChild(document.createElement("div"));
  for (let col = 0; col < TOTAL_COLS; col += 1) {
    seatGrid.appendChild(createColumnHeaderCell(col + 1));
  }

  for (let row = 0; row < TOTAL_ROWS; row += 1) {
    seatGrid.appendChild(createRowLabelCell(row + 1));

    for (let col = 0; col < TOTAL_COLS; col += 1) {
      const seat = createSeatButton(row, col, room[row][col], highlightedSeats);
      seatGrid.appendChild(seat);
    }
  }

  renderCounts();
}

seatGrid.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof HTMLButtonElement)) {
    return;
  }

  const row = Number(target.dataset.row);
  const col = Number(target.dataset.col);

  highlightedSeats = [];
  adjacentMatchIndex = -1;
  const result = reserveSeat(room, row, col);
  setStatus(result);
  renderRoom();
});

previousAdjacentButton.addEventListener("click", () => {
  selectAdjacentMatch(-1);
});

findAdjacentButton.addEventListener("click", () => {
  selectAdjacentMatch(1);
});

resetButton.addEventListener("click", () => {
  for (let row = 0; row < TOTAL_ROWS; row += 1) {
    for (let col = 0; col < TOTAL_COLS; col += 1) {
      room[row][col] = 0;
    }
  }

  highlightedSeats = [];
  adjacentMatchIndex = -1;
  setStatus("Room reset completed.");
  renderRoom();
});

renderRoom();
