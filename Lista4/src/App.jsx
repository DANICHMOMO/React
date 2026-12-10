import { useState, useEffect, useRef } from 'react';
import {
  DIFFICULTY_PRESETS,
  createBoard,
  calculate3BV,
  revealCells,
  formatLedNumber,
  getModeMetadata,
  computeGameStats,
} from './utils/gameLogic';
import {
  loadRatingData,
  saveRatingData,
  calculateRatingPoints,
} from './utils/ratingStorage';
import Board from './components/Board';
import NewGameDialog from './components/NewGameDialog';
import StatsAndRatingPanel from './components/StatsAndRatingPanel';

function SmileyFace({ status, isPressing }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#ffff00" stroke="#000000" strokeWidth="1.5" />
      {status === 'won' ? (
        <>
          <rect x="6" y="8" width="5" height="3.5" fill="#000000" />
          <rect x="13" y="8" width="5" height="3.5" fill="#000000" />
          <line x1="11" y1="9" x2="13" y2="9" stroke="#000000" strokeWidth="1.5" />
          <path d="M 7.5 15 Q 12 19 16.5 15" fill="none" stroke="#000000" strokeWidth="1.5" />
        </>
      ) : status === 'lost' ? (
        <>
          <line x1="7" y1="7.5" x2="10" y2="10.5" stroke="#000000" strokeWidth="1.5" />
          <line x1="10" y1="7.5" x2="7" y2="10.5" stroke="#000000" strokeWidth="1.5" />
          <line x1="14" y1="7.5" x2="17" y2="10.5" stroke="#000000" strokeWidth="1.5" />
          <line x1="17" y1="7.5" x2="14" y2="10.5" stroke="#000000" strokeWidth="1.5" />
          <path d="M 7.5 17 Q 12 13 16.5 17" fill="none" stroke="#000000" strokeWidth="1.5" />
        </>
      ) : isPressing ? (
        <>
          <circle cx="8.5" cy="9" r="1.5" fill="#000000" />
          <circle cx="15.5" cy="9" r="1.5" fill="#000000" />
          <circle cx="12" cy="15.5" r="2.3" fill="#000000" />
        </>
      ) : (
        <>
          <circle cx="8.5" cy="9" r="1.4" fill="#000000" />
          <circle cx="15.5" cy="9" r="1.4" fill="#000000" />
          <path d="M 7.5 14.5 Q 12 18.5 16.5 14.5" fill="none" stroke="#000000" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}

export default function App() {
  const defaultPreset = DIFFICULTY_PRESETS[0];
  const [config, setConfig] = useState({
    rows: defaultPreset.rows,
    cols: defaultPreset.cols,
    mines: defaultPreset.mines,
  });

  const [gameState, setGameState] = useState(() => {
    const initialBoard = createBoard(
      defaultPreset.rows,
      defaultPreset.cols,
      defaultPreset.mines
    );
    return {
      board: initialBoard,
      total3BV: calculate3BV(initialBoard),
    };
  });

  const [gameStatus, setGameStatus] = useState('playing');
  const [hasStartedMoving, setHasStartedMoving] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [activeClicks, setActiveClicks] = useState(0);
  const [wastedClicks, setWastedClicks] = useState(0);
  const [isPressingCell, setIsPressingCell] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [ratingData, setRatingData] = useState(() => loadRatingData());
  const [lastEarnedPoints, setLastEarnedPoints] = useState(null);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const startTimeRef = useRef(null);

  useEffect(() => {
    if (gameStatus !== 'playing' || !hasStartedMoving) return;

    let frameId;
    const tick = () => {
      if (startTimeRef.current !== null) {
        setElapsedMs(performance.now() - startTimeRef.current);
      }
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [gameStatus, hasStartedMoving]);

  const flagsCount = gameState.board
    .flat()
    .reduce((acc, cell) => (cell.isFlagged ? acc + 1 : acc), 0);

  const remainingMines = config.mines - flagsCount;
  const isGameOver = gameStatus !== 'playing';
  const ledSeconds = Math.floor(elapsedMs / 1000);

  const liveStats = computeGameStats({
    board: gameState.board,
    total3BV: gameState.total3BV,
    elapsedMs,
    activeClicks,
    wastedClicks,
    isWon: gameStatus === 'won',
  });

  const handleStartNewGame = (newConfig) => {
    const nextBoard = createBoard(newConfig.rows, newConfig.cols, newConfig.mines);
    setConfig(newConfig);
    setGameState({
      board: nextBoard,
      total3BV: calculate3BV(nextBoard),
    });
    setGameStatus('playing');
    setHasStartedMoving(false);
    startTimeRef.current = null;
    setElapsedMs(0);
    setActiveClicks(0);
    setWastedClicks(0);
    setIsPressingCell(false);
    setLastEarnedPoints(null);
    setIsNewRecord(false);
    setIsDialogOpen(false);
  };

  const recordFinishedGame = (won, finalBoard, finalElapsedMs, finalActive, finalWasted) => {
    const modeMeta = getModeMetadata(config);
    const finalStats = computeGameStats({
      board: finalBoard,
      total3BV: gameState.total3BV,
      elapsedMs: finalElapsedMs,
      activeClicks: finalActive,
      wastedClicks: finalWasted,
      isWon: won,
    });

    const earnedPoints = won ? calculateRatingPoints(finalStats, modeMeta.multiplier) : 0;

    setRatingData((prev) => {
      const previousBestForMode = prev.records
        .filter((r) => r.modeKey === modeMeta.key)
        .reduce((min, r) => (r.timeMs < min ? r.timeMs : min), Infinity);

      const newRecordAchieved = won && finalElapsedMs < previousBestForMode;
      setIsNewRecord(newRecordAchieved);
      setLastEarnedPoints(won ? earnedPoints : null);

      const newRecordEntry = won
        ? [
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              date: new Date().toISOString(),
              modeKey: modeMeta.key,
              modeLabel: modeMeta.label,
              timeMs: finalElapsedMs,
              bbbv: finalStats.total3BV,
              bbbvPerSec: finalStats.bbbvPerSec,
              efficiency: finalStats.efficiency,
              activeClicks: finalActive,
              wastedClicks: finalWasted,
              ratingPoints: earnedPoints,
            },
          ]
        : [];

      const updated = {
        gamesPlayed: prev.gamesPlayed + 1,
        gamesWon: prev.gamesWon + (won ? 1 : 0),
        records: [...newRecordEntry, ...prev.records].slice(0, 100),
      };

      saveRatingData(updated);
      return updated;
    });
  };

  const handleCellLeftClick = (row, col) => {
    setIsPressingCell(false);
    if (isGameOver) return;

    const now = performance.now();
    const result = revealCells(gameState.board, row, col, config.mines);

    if (!result.changed) {
      if (hasStartedMoving) {
        setWastedClicks((prev) => prev + 1);
      }
      return;
    }

    let currentStart = startTimeRef.current;
    if (!hasStartedMoving) {
      currentStart = now;
      startTimeRef.current = now;
      setHasStartedMoving(true);
    }

    const nextActive = activeClicks + 1;
    setActiveClicks(nextActive);
    setGameState((prev) => ({ ...prev, board: result.board }));

    if (result.status !== 'playing') {
      const finalElapsed = currentStart !== null ? Math.max(0, now - currentStart) : 0;
      setElapsedMs(finalElapsed);
      setGameStatus(result.status);
      recordFinishedGame(
        result.status === 'won',
        result.board,
        finalElapsed,
        nextActive,
        wastedClicks
      );
    }
  };

  const handleCellRightClick = (row, col) => {
    if (isGameOver) return;

    const target = gameState.board[row][col];
    if (target.isRevealed) {
      if (hasStartedMoving) {
        setWastedClicks((prev) => prev + 1);
      }
      return;
    }

    if (!hasStartedMoving) {
      startTimeRef.current = performance.now();
      setHasStartedMoving(true);
    }

    setActiveClicks((prev) => prev + 1);

    const updatedBoard = gameState.board.map((r) =>
      r.map((cell) =>
        cell.row === row && cell.col === col
          ? { ...cell, isFlagged: !cell.isFlagged }
          : cell
      )
    );

    setGameState((prev) => ({ ...prev, board: updatedBoard }));
  };

  const handleResetRating = () => {
    const empty = { gamesPlayed: 0, gamesWon: 0, records: [] };
    saveRatingData(empty);
    setRatingData(empty);
    setLastEarnedPoints(null);
    setIsNewRecord(false);
  };

  const statusLabels = {
    playing: 'Playing',
    won: 'Won',
    lost: 'Lost',
  };

  const statusBannerClasses = {
    playing: 'bg-[#c0c0c0] text-black',
    won: 'bg-[#d4f7d4] text-[#005a00]',
    lost: 'bg-[#ffd6d6] text-[#8b0000]',
  };

  return (
    <main className="min-h-screen bg-[#dcdcdc] px-3 py-5 font-sans text-black flex flex-col items-center justify-start">
      <div className="inline-flex max-w-full flex-col bg-[#c0c0c0] border-[3px] border-t-white border-l-white border-r-[#808080] border-b-[#808080] shadow-md">
        <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-[#000080] to-[#1084d0] px-2.5 py-1.5 text-sm font-bold text-white">
          <span>Minesweeper — minesweeper.online Edition</span>
          <span className="text-xs font-normal opacity-90">
            {config.rows}×{config.cols} | {config.mines} mines | 3BV: {gameState.total3BV}
          </span>
        </div>

        <div className="flex flex-col gap-2 p-2.5">
          <div className="flex flex-wrap gap-2.5 px-1 text-xs">
            {DIFFICULTY_PRESETS.map((preset) => {
              const isActive =
                config.rows === preset.rows &&
                config.cols === preset.cols &&
                config.mines === preset.mines;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    handleStartNewGame({
                      rows: preset.rows,
                      cols: preset.cols,
                      mines: preset.mines,
                    })
                  }
                  className={`cursor-pointer border-none bg-transparent px-1 py-0.5 text-xs ${
                    isActive
                      ? 'font-bold text-black no-underline'
                      : 'text-[#0000ee] underline hover:text-[#ff0000]'
                  }`}
                >
                  {preset.shortLabel}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setIsDialogOpen(true)}
              className="cursor-pointer border-none bg-transparent px-1 py-0.5 text-xs text-[#0000ee] underline hover:text-[#ff0000]"
            >
              Custom...
            </button>
          </div>

          <header className="flex flex-wrap items-center justify-between gap-3 bg-[#c0c0c0] px-2.5 py-1.5 border-[3px] border-t-[#808080] border-l-[#808080] border-r-white border-b-white">
            <div className="flex items-center gap-2">
              <div
                title="Remaining mines counter"
                className="select-none bg-black px-1.5 py-0.5 font-mono text-2xl font-black leading-tight tracking-widest text-[#ff0000] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
              >
                {formatLedNumber(remainingMines)}
              </div>
              <span className="text-xs text-[#222222]">
                {config.mines} mines - {flagsCount} flags = {remainingMines}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleStartNewGame(config)}
              title="New game"
              aria-label="New game"
              className="flex h-9 w-9 cursor-pointer items-center justify-center bg-[#c0c0c0] p-0 border-[3px] border-t-white border-l-white border-r-[#808080] border-b-[#808080] active:border-t-[#808080] active:border-l-[#808080] active:border-r-white active:border-b-white"
            >
              <SmileyFace status={gameStatus} isPressing={isPressingCell} />
            </button>

            <div className="flex items-center gap-2">
              <div
                title={`Exact time: ${liveStats.formattedTime} s`}
                className="select-none bg-black px-1.5 py-0.5 font-mono text-2xl font-black leading-tight tracking-widest text-[#ff0000] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
              >
                {formatLedNumber(ledSeconds)}
              </div>
            </div>
          </header>

          <div
            className={`flex flex-wrap items-center justify-between gap-2 px-2.5 py-1 text-xs border-[3px] border-t-[#808080] border-l-[#808080] border-r-white border-b-white ${statusBannerClasses[gameStatus]}`}
          >
            <div>
              <span>
                Status: <strong>{statusLabels[gameStatus]}</strong>
              </span>
              {gameStatus === 'won' && (
                <span>
                  {' '}
                  — Congratulations! You won in <strong>{liveStats.formattedTime} s</strong>.
                </span>
              )}
              {gameStatus === 'lost' && (
                <span>
                  {' '}
                  — Game over! You hit a mine ({liveStats.formattedTime} s).
                </span>
              )}
            </div>
            <span className="font-mono font-bold">Time: {liveStats.formattedTime} s</span>
          </div>

          <Board
            board={gameState.board}
            cols={config.cols}
            isGameOver={isGameOver}
            onCellLeftClick={handleCellLeftClick}
            onCellRightClick={handleCellRightClick}
            onPressStart={() => setIsPressingCell(true)}
            onPressEnd={() => setIsPressingCell(false)}
          />

          <StatsAndRatingPanel
            stats={liveStats}
            gameStatus={gameStatus}
            ratingData={ratingData}
            lastEarnedPoints={lastEarnedPoints}
            isNewRecord={isNewRecord}
            onResetRating={handleResetRating}
          />
        </div>
      </div>

      <NewGameDialog
        isOpen={isDialogOpen}
        initialConfig={config}
        onStartGame={handleStartNewGame}
        onClose={() => setIsDialogOpen(false)}
      />
    </main>
  );
}