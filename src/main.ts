type SeatState = 0 | 1;
type SeatRow = SeatState[];
type SeatMatrix = SeatRow[];
type AdjacentResult = [[number, number], [number, number]] | "No adjacent seats found";

const TOTAL_ROWS = 8;
const TOTAL_COLS = 10;

// Creates an 8x10 matrix where every seat starts as available (0).
function initializeRoom(): SeatMatrix {
  return Array.from({ length: TOTAL_ROWS }, () =>
    Array.from({ length: TOTAL_COLS }, (): SeatState => 0),
  );
}

// Prints the room with row and column labels: L = available, X = occupied.
function displayRoom(matrix: SeatMatrix): void {
  const header = ["  ", ...Array.from({ length: TOTAL_COLS }, (_, i) => (i + 1).toString().padStart(2, " "))].join(" ");
  console.log(header);

  for (let row = 0; row < matrix.length; row += 1) {
    const seats = matrix[row].map((seat) => (seat === 0 ? " L" : " X")).join(" ");
    console.log(`${(row + 1).toString().padStart(2, " ")} ${seats}`);
  }
}

// Attempts to reserve a seat if coordinates are valid and the seat is free.
function reserveSeat(matrix: SeatMatrix, row: number, col: number): string {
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

// Returns [availableSeats, occupiedSeats].
function getSeatCounts(matrix: SeatMatrix): [number, number] {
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

// Finds the first pair of horizontally adjacent available seats.
function findAdjacentSeats(matrix: SeatMatrix): AdjacentResult {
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

// Helper for test case 5 to create a fully occupied room.
function fillRoom(matrix: SeatMatrix): void {
  for (let row = 0; row < matrix.length; row += 1) {
    for (let col = 0; col < matrix[row].length; col += 1) {
      matrix[row][col] = 1;
    }
  }
}

function runDemo(): void {
  const room = initializeRoom();

  console.log("\n1) Empty room:");
  displayRoom(room);
  const [available1, occupied1] = getSeatCounts(room);
  console.log(`Available: ${available1}, Occupied: ${occupied1}`);

  console.log("\n2) Reserve several seats:");
  console.log(reserveSeat(room, 2, 3));
  console.log(reserveSeat(room, 2, 4));
  console.log(reserveSeat(room, 5, 9));
  displayRoom(room);
  const [available2, occupied2] = getSeatCounts(room);
  console.log(`Available: ${available2}, Occupied: ${occupied2}`);

  console.log("\n3) Failed reservation (seat already taken):");
  console.log(reserveSeat(room, 2, 3));

  console.log("\n4) Adjacent search in partially full room:");
  const adjacentInPartial = findAdjacentSeats(room);
  console.log(adjacentInPartial);

  console.log("\n5) Adjacent search in full room:");
  const fullRoom = initializeRoom();
  fillRoom(fullRoom);
  displayRoom(fullRoom);
  const adjacentInFull = findAdjacentSeats(fullRoom);
  console.log(adjacentInFull);
}

runDemo();
