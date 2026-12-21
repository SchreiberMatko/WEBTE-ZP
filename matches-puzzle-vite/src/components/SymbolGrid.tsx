import SymbolCell from './SymbolCell';

type SymbolGridProps = {
  grids: number[][];
};

// The symbols in a row, from left to right.
function SymbolGrid({ grids }: SymbolGridProps) {
  return (
    <div className="symbol-grid">
      {grids.map((grid, index) => (
        <SymbolCell key={index} grid={grid} />
      ))}
    </div>
  );
}

export default SymbolGrid;
