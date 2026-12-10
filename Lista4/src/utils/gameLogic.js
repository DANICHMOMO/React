export const DIFFICULTY_PRESETS = [
  {
    id: 'beginner',
    label: 'Beginner (9×9, 10 mines)',
    shortLabel: 'Beginner',
    rows: 9,
    cols: 9,
    mines: 10,
    multiplier: 1.0,
  },
  {
    id: 'intermediate',
    label: 'Intermediate (16×16, 40 mines)',
    shortLabel: 'Intermediate',
    rows: 16,
    cols: 16,
    mines: 40,
    multiplier: 2.5,
  },
  {
    id: 'expert',
    label: 'Expert (16×30, 99 mines)',
    shortLabel: 'Expert',
    rows: 16,
    cols: 30,
    mines: 99,
    multiplier: 5.0,
  },
];

const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

function getNeighbors(board, row, col) {
  const rows = board.length;
  const cols = board[0].length;
  const neighbors = [];

  for (const [dr, dc] of DIRECTIONS) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
      neighbors.push(board[nr][nc]);
    }
  }

  return neighbors;
}

export function calculate3BV(board, onlyRevealed = false) {
  const rows = board.length;
  const cols = board[0].length;
  const visitedZero = Array.from({ length: rows }, () => Array(cols).fill(false));
  const coveredByOpening = Array.from({ length: rows }, () => Array(cols).fill(false));

  let bbbv = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = board[r][c];
      if (cell.hasMine || cell.neighborMines !== 0 || visitedZero[r][c]) continue;
      if (onlyRevealed && !cell.isRevealed) continue;

      bbbv++;
      const queue = [[r, c]];
      visitedZero[r][c] = true;
      coveredByOpening[r][c] = true;

      let head = 0;
      while (head < queue.length) {
        const [cr, cc] = queue[head++];
        for (const neighbor of getNeighbors(board, cr, cc)) {
          if (neighbor.hasMine) continue;
          coveredByOpening[neighbor.row][neighbor.col] = true;

          if (
            neighbor.neighborMines === 0 &&
            !visitedZero[neighbor.row][neighbor.col] &&
            (!onlyRevealed || neighbor.isRevealed)
          ) {
            visitedZero[neighbor.row][neighbor.col] = true;
            queue.push([neighbor.row, neighbor.col]);
          }
        }
      }
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = board[r][c];
      if (cell.hasMine || coveredByOpening[r][c]) continue;
      if (onlyRevealed && !cell.isRevealed) continue;
      bbbv++;
    }
  }

  return bbbv;
}

export function createBoard(rows, cols, minesCount) {
  const board = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => ({
      row,
      col,
      hasMine: false,
      isRevealed: false,
      isFlagged: false,
      neighborMines: 0,
      exploded: false,
    }))
  );

  const totalCells = rows * cols;
  const safeMinesCount = Math.min(Math.max(1, minesCount), totalCells - 1);
  let placedMines = 0;

  while (placedMines < safeMinesCount) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);

    if (!board[r][c].hasMine) {
      board[r][c].hasMine = true;
      placedMines++;
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].hasMine) continue;

      let count = 0;
      for (const [dr, dc] of DIRECTIONS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].hasMine) {
          count++;
        }
      }
      board[r][c].neighborMines = count;
    }
  }

  return board;
}

export function revealCells(board, row, col, totalMines) {
  const target = board[row][col];
  if (target.isFlagged) {
    return { board, status: 'playing', changed: false };
  }

  const rows = board.length;
  const cols = board[0].length;
  const nextBoard = board.map((r) => r.map((cell) => ({ ...cell })));
  const queue = [];

  if (target.isRevealed) {
    if (target.hasMine || target.neighborMines === 0) {
      return { board, status: 'playing', changed: false };
    }

    const neighbors = getNeighbors(nextBoard, row, col);
    const flaggedCount = neighbors.filter((n) => n.isFlagged).length;
    const unflaggedHidden = neighbors.filter((n) => !n.isRevealed && !n.isFlagged);

    if (flaggedCount !== target.neighborMines || unflaggedHidden.length === 0) {
      return { board, status: 'playing', changed: false };
    }

    const triggeredMines = unflaggedHidden.filter((n) => n.hasMine);
    if (triggeredMines.length > 0) {
      for (const mineCell of triggeredMines) {
        mineCell.isRevealed = true;
        mineCell.exploded = true;
      }
      for (const r of nextBoard) {
        for (const cell of r) {
          if (cell.hasMine) {
            cell.isRevealed = true;
          }
        }
      }
      return { board: nextBoard, status: 'lost', changed: true };
    }

    for (const neighbor of unflaggedHidden) {
      neighbor.isRevealed = true;
      if (neighbor.neighborMines === 0) {
        queue.push([neighbor.row, neighbor.col]);
      }
    }
  } else {
    if (target.hasMine) {
      nextBoard[row][col].isRevealed = true;
      nextBoard[row][col].exploded = true;
      for (const r of nextBoard) {
        for (const cell of r) {
          if (cell.hasMine) {
            cell.isRevealed = true;
          }
        }
      }
      return { board: nextBoard, status: 'lost', changed: true };
    }

    nextBoard[row][col].isRevealed = true;
    if (nextBoard[row][col].neighborMines === 0) {
      queue.push([row, col]);
    }
  }

  let head = 0;
  while (head < queue.length) {
    const [cr, cc] = queue[head++];
    for (const neighbor of getNeighbors(nextBoard, cr, cc)) {
      if (!neighbor.isRevealed && !neighbor.isFlagged && !neighbor.hasMine) {
        neighbor.isRevealed = true;
        if (neighbor.neighborMines === 0) {
          queue.push([neighbor.row, neighbor.col]);
        }
      }
    }
  }

  const revealedSafeCells = nextBoard
    .flat()
    .filter((cell) => cell.isRevealed && !cell.hasMine).length;

  const totalSafeCells = rows * cols - totalMines;
  const status = revealedSafeCells === totalSafeCells ? 'won' : 'playing';

  return { board: nextBoard, status, changed: true };
}

export function formatLedNumber(value) {
  const clamped = Math.max(-99, Math.min(999, value));
  if (clamped < 0) {
    return `-${String(Math.abs(clamped)).padStart(2, '0')}`;
  }
  return String(clamped).padStart(3, '0');
}

export function getModeMetadata(config) {
  const preset = DIFFICULTY_PRESETS.find(
    (p) => p.rows === config.rows && p.cols === config.cols && p.mines === config.mines
  );

  if (preset) {
    return {
      key: preset.id,
      label: preset.shortLabel,
      multiplier: preset.multiplier,
    };
  }

  const density = config.mines / (config.rows * config.cols);
  const customMultiplier = Math.max(0.5, Number(((config.rows * config.cols * density) / 16).toFixed(2)));

  return {
    key: 'custom',
    label: `Custom (${config.rows}×${config.cols}, ${config.mines})`,
    multiplier: customMultiplier,
  };
}

export function computeGameStats({ board, total3BV, elapsedMs, activeClicks, wastedClicks, isWon }) {
  const solved3BV = isWon ? total3BV : calculate3BV(board, true);
  const totalClicks = activeClicks + wastedClicks;
  const seconds = elapsedMs / 1000;
  const safeSeconds = Math.max(seconds, 0.001);

  const bbbvPerSec = elapsedMs > 0 ? solved3BV / safeSeconds : 0;
  const efficiency = totalClicks > 0 ? (solved3BV / totalClicks) * 100 : 0;

  return {
    total3BV,
    solved3BV,
    elapsedMs,
    formattedTime: seconds.toFixed(3),
    bbbvPerSec,
    formattedBbbvPerSec: bbbvPerSec.toFixed(3),
    efficiency,
    formattedEfficiency: efficiency.toFixed(1),
    activeClicks,
    wastedClicks,
    totalClicks,
  };
}