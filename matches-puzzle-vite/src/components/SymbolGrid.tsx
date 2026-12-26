import SymbolCell from './SymbolCell';

type SymbolGridProps = {
  lefts: number[];
  grids: number[][];
  // Which symbols to highlight red.
  wrong: boolean[];
};

// The symbols in a row, from left to right.
function SymbolGrid({ lefts, grids, wrong }: SymbolGridProps) {
  return (
    <div className="symbol-grid">
      {lefts.map((left, index) => (
        <SymbolCell key={index} left={left} grid={grids[index]} wrong={wrong[index]} />
      ))}
    </div>
  );
}

export default SymbolGrid;
