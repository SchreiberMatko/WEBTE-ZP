import SymbolCell from './SymbolCell';

// The symbols in a row, from left to right.
function SymbolGrid({ grids }) {
  return (
    <div className="symbol-grid">
      {grids.map((grid, index) => (
        <SymbolCell key={index} grid={grid} />
      ))}
    </div>
  );
}

export default SymbolGrid;
