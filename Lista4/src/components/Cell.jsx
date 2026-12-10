const NUMBER_COLOR_CLASSES = {
  1: 'text-[#0000ff] font-black',
  2: 'text-[#008000] font-black',
  3: 'text-[#ff0000] font-black',
  4: 'text-[#000080] font-black',
  5: 'text-[#800000] font-black',
  6: 'text-[#008080] font-black',
  7: 'text-[#000000] font-black',
  8: 'text-[#808080] font-black',
};

function FlagIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <polygon points="8,2 3,5 8,8" fill="#ff0000" />
      <rect x="8" y="2" width="1.5" height="10" fill="#000000" />
      <rect x="4" y="12" width="8" height="2" fill="#000000" />
    </svg>
  );
}

function MineIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <line x1="8" y1="1" x2="8" y2="15" stroke="#000000" strokeWidth="1.5" />
      <line x1="1" y1="8" x2="15" y2="8" stroke="#000000" strokeWidth="1.5" />
      <line x1="3" y1="3" x2="13" y2="13" stroke="#000000" strokeWidth="1.5" />
      <line x1="13" y1="3" x2="3" y2="13" stroke="#000000" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="4.5" fill="#000000" />
      <circle cx="6.5" cy="6.5" r="1.3" fill="#ffffff" />
    </svg>
  );
}

export default function Cell({
  cell,
  disabled,
  onLeftClick,
  onRightClick,
  onPressStart,
  onPressEnd,
}) {
  const handleContextMenu = (e) => {
    e.preventDefault();
    onRightClick(cell.row, cell.col);
  };

  const handleMouseDown = (e) => {
    if (disabled) return;
    if (e.button === 0 && !cell.isFlagged && (!cell.isRevealed || cell.neighborMines > 0)) {
      onPressStart();
    }
  };

  const handleAuxClick = (e) => {
    if (e.button === 1 && cell.isRevealed && cell.neighborMines > 0) {
      e.preventDefault();
      onLeftClick(cell.row, cell.col);
    }
  };

  const baseClasses =
    'flex h-7 w-7 aspect-square select-none items-center justify-center rounded-none p-0 text-[15px] leading-none';

  let stateClasses = '';
  let content = null;

  if (cell.isRevealed) {
    if (cell.hasMine) {
      stateClasses = `${
        cell.exploded ? 'bg-[#ff0000]' : 'bg-[#c0c0c0]'
      } border-t border-l border-[#808080] cursor-default`;
      content = <MineIcon />;
    } else {
      const colorClass = NUMBER_COLOR_CLASSES[cell.neighborMines] || '';
      const cursorClass =
        cell.neighborMines > 0 && !disabled ? 'cursor-pointer' : 'cursor-default';
      stateClasses = `bg-[#c0c0c0] border-t border-l border-[#808080] ${colorClass} ${cursorClass}`;
      content = cell.neighborMines > 0 ? cell.neighborMines : null;
    }
  } else if (cell.isFlagged) {
    stateClasses =
      'bg-[#c0c0c0] border-[3px] border-t-white border-l-white border-r-[#808080] border-b-[#808080] cursor-pointer';
    content = <FlagIcon />;
  } else {
    stateClasses =
      'bg-[#c0c0c0] border-[3px] border-t-white border-l-white border-r-[#808080] border-b-[#808080] cursor-pointer active:enabled:border active:enabled:border-[#808080] active:enabled:bg-[#bdbdbd]';
  }

  return (
    <button
      type="button"
      className={`${baseClasses} ${stateClasses}`}
      disabled={disabled}
      onClick={() => onLeftClick(cell.row, cell.col)}
      onAuxClick={handleAuxClick}
      onContextMenu={handleContextMenu}
      onMouseDown={handleMouseDown}
      onMouseUp={onPressEnd}
      onMouseLeave={onPressEnd}
      aria-label={`Cell (${cell.row + 1}, ${cell.col + 1})`}
    >
      {content}
    </button>
  );
}