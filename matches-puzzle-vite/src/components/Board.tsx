import SymbolGrid from './SymbolGrid';
import Match from './Match';
import { symbolToGrid } from '../logic/symbols';
import './Board.css';

type BoardProps = {
  symbols: string[];
};

// Draws the symbols with their slots, and the matches on top of them.
function Board({ symbols }: BoardProps) {
  // Worked out once here, so the slots and the matches always agree.
  const grids = symbols.map(symbolToGrid);

  return (
    <div className="board">
      <SymbolGrid grids={grids} />
      {grids.flatMap((grid, symbolIndex) =>
        grid.map(slot => (
          <Match key={`${symbolIndex}-${slot}`} symbolIndex={symbolIndex} slot={slot} />
        ))
      )}
    </div>
  );
}

export default Board;
