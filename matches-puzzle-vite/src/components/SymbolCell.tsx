import type { CSSProperties } from 'react';
import Slot from './Slot';
import { SLOTS } from '../logic/slots';

type SymbolCellProps = {
  left: number;
  grid: number[];
  // Whether to highlight it red.
  wrong: boolean;
};

// One symbol: all of its slots, each one knowing whether it has a match.
// --left puts it where its left side is (see Board.css). In a wrong symbol,
// the slots with a match are red.
function SymbolCell({ left, grid, wrong }: SymbolCellProps) {
  return (
    <div className="symbol" data-wrong={wrong} style={{ '--left': left } as CSSProperties}>
      {SLOTS.map((_, number) => (
        <Slot key={number} number={number} occupied={grid.includes(number)} />
      ))}
    </div>
  );
}

export default SymbolCell;
