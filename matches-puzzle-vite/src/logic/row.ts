// The row of symbols on the board. Plain functions only, no React in this file.
// Positions are in match lengths, see slots.ts.
import { rotationOf } from './rotations';
import { gridToSymbol, symbolToGrid } from './symbols';
import { findSlot, GAP, SLOTS, THICKNESS, UNIT, type Stick } from './slots';

// The most symbols the row can have.
export const MAX_SYMBOLS = 10;

// A symbol goes from the outer edge of its left slots to the outer edge of its
// right slots, so it is one match length plus one match width wide.
const SYMBOL_WIDTH = 1 + THICKNESS / UNIT;

// A match: where it is now, and where it started (right click puts it back there).
export type MatchState = Stick & { home: Stick };

// A match is back where it started when it is turned the same way (standing, lying,
// ...) and its middle is within "range" of where it started. Otherwise it has been
// moved, and it is drawn burned.
export function isMoved(match: MatchState, range: number) {
  const { home } = match;
  const turned = rotationOf(match.angle) !== rotationOf(home.angle);
  return turned || Math.hypot(match.x - home.x, match.y - home.y) > range;
}

export type BoardState = {
  // Where the left side of each symbol is (its left slots' middle), from left to right.
  lefts: number[];
  matches: MatchState[];
};

// Which symbols the matches make.
export type Reading = {
  // Which symbol and which of its slots each match is in, null when in none.
  places: ({ symbol: number; slot: number } | null)[];
  // The slots with a match, for each symbol.
  grids: number[][];
  // The symbols from left to right, undefined for one that is not known.
  found: (string | undefined)[];
};

export function readRow({ lefts, matches }: BoardState): Reading {
  const places = matches.map(match => findSlot(lefts, match));
  const grids = lefts.map((_, symbol) => places.flatMap(p => (p?.symbol === symbol ? [p.slot] : [])));
  return { places, grids, found: grids.map(gridToSymbol) };
}

// The symbols next to each other with a GAP between them, in the middle of the board.
export function startBoard(symbols: string[]): BoardState {
  const step = SYMBOL_WIDTH + GAP / UNIT;
  const lefts = symbols.map((_, i) => (i - (symbols.length - 1) / 2) * step - 0.5);
  const matches = symbols.map(symbolToGrid).flatMap((grid, i) =>
    grid.map(slot => {
      const stick = { ...SLOTS[slot], x: lefts[i] + SLOTS[slot].x };
      return { ...stick, home: stick };
    })
  );
  return { lefts, matches };
}

// Whether there is at least a GAP between every two symbols. (lefts are in
// order, so only neighbours need checking. The 1e-9 allows for rounding.)
function fits(lefts: number[]) {
  const smallest = SYMBOL_WIDTH + GAP / UNIT - 1e-9;
  return lefts.every((left, i) => i === 0 || left - lefts[i - 1] >= smallest);
}

// A match just right or left of a symbol pushes the symbol that way, by half a
// match or by a whole one, so that the match becomes part of it. For example a
// lying match at the top right of a "1" makes the "1" the left side, with the
// lying match on top; at the top left of a left side, it makes a "7".
// Only when every other match of the symbol still counts in it, and there is
// still a GAP to the symbols next to it.
function pushSymbol(lefts: number[], matches: MatchState[], index: number) {
  const match = matches[index];

  for (const symbol of lefts.keys()) {
    const others = matches.filter((m, i) => i !== index && findSlot(lefts, m)?.symbol === symbol);
    // The smallest push first. (A symbol pushed past its neighbour does not fit.)
    for (const step of [0.5, -0.5, 1, -1]) {
      const pushed = lefts.map((left, i) => (i === symbol ? left + step : left));
      const countsIn = (m: Stick) => findSlot(pushed, m)?.symbol === symbol;
      if (fits(pushed) && countsIn(match) && others.every(countsIn)) return pushed;
    }
  }
  return null;
}

// A match away from the symbols starts a new symbol around it: a standing match
// as its right side (or its middle, if it is too low or high for that), any
// other match in its middle. Only if there is room, and the match counts in it.
function newSymbol(lefts: number[], match: Stick) {
  if (lefts.length >= MAX_SYMBOLS) return null;

  const places = rotationOf(match.angle) === 'vertical' ? [match.x - 1, match.x - 0.5] : [match.x - 0.5];
  for (const left of places) {
    const added = [...lefts, left].sort((a, b) => a - b);
    if (fits(added) && findSlot(added, match)?.symbol === added.indexOf(left)) return added;
  }
  return null;
}

// Called after the match at "index" was moved, turned or put back.
export function placeMatch(board: BoardState, index: number): BoardState {
  const { matches } = board;
  let lefts = board.lefts;

  if (!findSlot(lefts, matches[index])) {
    lefts = pushSymbol(lefts, matches, index) ?? newSymbol(lefts, matches[index]) ?? lefts;
  }

  // A symbol that no match counts in disappears. The others stay where they are.
  const used = matches.map(match => findSlot(lefts, match)?.symbol);
  return { lefts: lefts.filter((_, symbol) => used.includes(symbol)), matches };
}
