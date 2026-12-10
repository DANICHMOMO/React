import { useState, useEffect } from 'react';
import { DIFFICULTY_PRESETS } from '../utils/gameLogic';

export default function NewGameDialog({ isOpen, initialConfig, onStartGame, onClose }) {
  const [rows, setRows] = useState(initialConfig.rows);
  const [cols, setCols] = useState(initialConfig.cols);
  const [mines, setMines] = useState(initialConfig.mines);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setRows(initialConfig.rows);
      setCols(initialConfig.cols);
      setMines(initialConfig.mines);
      setError('');
    }
  }, [isOpen, initialConfig]);

  if (!isOpen) return null;

  const handlePresetSelect = (preset) => {
    setRows(preset.rows);
    setCols(preset.cols);
    setMines(preset.mines);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsedRows = Number(rows);
    const parsedCols = Number(cols);
    const parsedMines = Number(mines);

    if (parsedRows < 4 || parsedRows > 30 || parsedCols < 4 || parsedCols > 40) {
      setError('Board dimensions must be within range: rows 4–30, columns 4–40.');
      return;
    }

    const maxMines = parsedRows * parsedCols - 1;
    if (parsedMines < 1 || parsedMines > maxMines) {
      setError(`Mines count must be between 1 and ${maxMines}.`);
      return;
    }

    onStartGame({ rows: parsedRows, cols: parsedCols, mines: parsedMines });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <div className="w-full max-w-[420px] bg-[#c0c0c0] border-[3px] border-t-white border-l-white border-r-[#808080] border-b-[#808080] shadow-lg">
        <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-[#000080] to-[#1084d0] px-2.5 py-1.5 text-sm font-bold text-white">
          <span id="dialog-title">New Game — Board Settings</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-5 w-5 cursor-pointer items-center justify-center bg-[#c0c0c0] text-xs font-bold text-black border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] active:border-t-[#808080] active:border-l-[#808080] active:border-r-white active:border-b-white"
          >
            ✕
          </button>
        </div>

        <div className="p-3.5">
          <div className="mb-3.5">
            <span className="mb-1.5 block text-xs font-bold text-black">
              Difficulty presets (minesweeper.online):
            </span>
            <div className="flex flex-col gap-1.5">
              {DIFFICULTY_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePresetSelect(preset)}
                  className="cursor-pointer bg-[#c0c0c0] px-3 py-1.5 text-left text-xs font-semibold text-black border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] active:border-t-[#808080] active:border-l-[#808080] active:border-r-white active:border-b-white"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
            <label className="flex items-center justify-between gap-3 text-sm text-black">
              <span>Height (rows):</span>
              <input
                type="number"
                min="4"
                max="30"
                value={rows}
                onChange={(e) => setRows(e.target.value)}
                required
                className="w-24 bg-white px-2 py-1 text-sm text-black border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white focus:outline-none"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-sm text-black">
              <span>Width (columns):</span>
              <input
                type="number"
                min="4"
                max="40"
                value={cols}
                onChange={(e) => setCols(e.target.value)}
                required
                className="w-24 bg-white px-2 py-1 text-sm text-black border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white focus:outline-none"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-sm text-black">
              <span>Mines count:</span>
              <input
                type="number"
                min="1"
                max={Math.max(1, Number(rows) * Number(cols) - 1)}
                value={mines}
                onChange={(e) => setMines(e.target.value)}
                required
                className="w-24 bg-white px-2 py-1 text-sm text-black border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white focus:outline-none"
              />
            </label>

            {error && <p className="m-0 text-xs font-semibold text-[#b00000]">{error}</p>}

            <div className="mt-1.5 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer bg-[#c0c0c0] px-3 py-1.5 text-xs font-semibold text-black border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] active:border-t-[#808080] active:border-l-[#808080] active:border-r-white active:border-b-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer bg-[#c0c0c0] px-3 py-1.5 text-xs font-semibold text-black outline outline-1 outline-black border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] active:border-t-[#808080] active:border-l-[#808080] active:border-r-white active:border-b-white"
              >
                Start Game
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}