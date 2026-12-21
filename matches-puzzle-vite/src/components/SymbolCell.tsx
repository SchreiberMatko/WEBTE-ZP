import Slot from './Slot';

const SLOT_NUMBERS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

type SymbolCellProps = {
  grid: number[];
};

// One symbol: all of its slots, each one knowing whether it has a match.
function SymbolCell({ grid }: SymbolCellProps) {
  return (
    <div className="symbol">
      {SLOT_NUMBERS.map(number => (
        <Slot key={number} number={number} occupied={grid.includes(number)} />
      ))}
    </div>
  );
}

export default SymbolCell;
