import Cell from './Cell';

export default function Board({
  board,
  cols,
  isGameOver,
  onCellLeftClick,
  onCellRightClick,
  onPressStart,
  onPressEnd,
}) {
  return (
    <div className="inline-block max-w-full self-center overflow-x-auto bg-[#c0c0c0] border-[3px] border-t-[#808080] border-l-[#808080] border-r-white border-b-white">
      <div
        className="grid gap-0"
        style={{ gridTemplateColumns: `repeat(${cols}, 28px)` }}
      >
        {board.map((row) =>
          row.map((cell) => (
            <Cell
              key={`${cell.row}-${cell.col}`}
              cell={cell}
              disabled={isGameOver}
              onLeftClick={onCellLeftClick}
              onRightClick={onCellRightClick}
              onPressStart={onPressStart}
              onPressEnd={onPressEnd}
            />
          ))
        )}
      </div>
    </div>
  );
}