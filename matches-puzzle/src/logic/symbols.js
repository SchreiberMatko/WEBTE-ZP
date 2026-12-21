// Which slots have a match, for each symbol. Only for gameModes.ARABIC.
// Slot numbers are explained in components/Board.css. Write each grid in
// increasing order.
//
//    -2-
//   0   5
//    -3-
//   1   6
//    -4-
//
// Some symbols can be made in more than one way, so each one has a list of
// grids. The first grid is the one used when the symbol is drawn.
const ARABIC_GRIDS = {
  '0': [[0, 1, 2, 4, 5, 6]],
  '1': [[5, 6]],
  '2': [[1, 2, 3, 4, 5]],
  '3': [[2, 3, 4, 5, 6]],
  '4': [[0, 3, 5, 6]],
  '5': [[0, 2, 3, 4, 6]],
  '6': [[0, 1, 2, 3, 4, 6]],
  '7': [[2, 5, 6]],
  '8': [[0, 1, 2, 3, 4, 5, 6]],
  '9': [[0, 2, 3, 4, 5, 6]],
  '+': [[3, 7], [8, 9]], // upper plus first
  '-': [[3], [9]],       // upper minus first
  '=': [[3, 9]],
  '*': [[10,12],[11,13]],
  '/': [[10],[11]],
  '<':[[11,12]],
  '>':[[10,13]]
};

export function gridToSymbol(matches) {
  // (a, b) => a - b sorts numbers properly, sort() alone would put 10 before 2.
  const ordered = [...matches].sort((a, b) => a - b).join();
  return Object.keys(ARABIC_GRIDS).find(symbol =>
    ARABIC_GRIDS[symbol].some(grid => grid.join() === ordered)
  );
}

// The opposite of gridToSymbol: gives the first grid of the symbol.
export function symbolToGrid(symbol) {
  return ARABIC_GRIDS[symbol][0];
}

// TODO: go through allMatches from left to right (sorted by x) and work out
// which symbols they make. mode is one of gameModes from components/Game.js.
export function locateSymbols(mode, allMatches) {}
