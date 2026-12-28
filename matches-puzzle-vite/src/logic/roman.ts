// The Roman game mode. Plain functions only, no React in this file.
//
// There are no slots here: Roman symbols are too different in width (an I is one
// match wide, a V is wide), and an I has to fit in front of a V. Instead, the
// symbols are recognised from how the matches lie next to each other.
import { checkEquation } from './equation';
import { rotationOf } from './rotations';
import { isMoved, type BoardState, type Reading } from './row';
import { RANGE, THICKNESS, UNIT, type Stick } from './slots';

// How far a diagonal match leans from a standing one, in degrees. A smaller number
// makes V, X and / higher and narrower, but also harder to tell apart.
export const ROMAN_DIAGONAL = 20;

// How far the legs of a V are from each other, so that they touch at the bottom.
const V_WIDTH = Math.sin((ROMAN_DIAGONAL * Math.PI) / 180);

// How near to its start a match does not count as moved. Half of a V, so that a
// match of an X that is moved far enough to make a V always counts as moved.
export const ROMAN_RANGE = V_WIDTH / 2;

// Between two symbols at the start, in match lengths. 0.5 is the least that leaves
// enough space to make an X or a / into a V, and an I into a +. To make an I into a C
// or an L when there is a symbol after it, it would have to be 1.
const ROMAN_GAP = 0.5;

// The matches of each symbol, all of them one match high. x is counted from the
// symbol's first match, y from the top of the board.
const ROMAN_SYMBOLS: Record<string, Stick[]> = {
  C: [{ x: 0, y: 0.5, angle: 0 }, { x: 0.5, y: 0, angle: 270 }, { x: 0.5, y: 1, angle: 270 }],
  L: [{ x: 0, y: 0.5, angle: 0 }, { x: 0.5, y: 1, angle: 270 }],
  X: [{ x: 0, y: 0.5, angle: 360 - ROMAN_DIAGONAL }, { x: 0, y: 0.5, angle: ROMAN_DIAGONAL }],
  V: [{ x: 0, y: 0.5, angle: 360 - ROMAN_DIAGONAL }, { x: V_WIDTH, y: 0.5, angle: ROMAN_DIAGONAL }],
  '+': [{ x: 0, y: 0.5, angle: 0 }, { x: 0, y: 0.5, angle: 270 }],
  '=': [{ x: 0, y: 0.35, angle: 270 }, { x: 0, y: 0.65, angle: 270 }],
  I: [{ x: 0, y: 0.5, angle: 0 }],
  '-': [{ x: 0, y: 0.5, angle: 270 }],
  '/': [{ x: 0, y: 0.5, angle: ROMAN_DIAGONAL }],
};

// Where some matches begin and end from left to right.
function edges(sticks: Stick[]) {
  const sides = sticks.flatMap(({ x, angle }) => {
    const turn = (angle * Math.PI) / 180;
    const width = Math.abs(Math.sin(turn)) + (Math.abs(Math.cos(turn)) * THICKNESS) / UNIT;
    return [x - width / 2, x + width / 2];
  });
  return { start: Math.min(...sides), end: Math.max(...sides) };
}

// The symbols next to each other with a ROMAN_GAP between them, in the middle of the board.
export function startRoman(symbols: string[]): BoardState {
  let end = 0;
  const sticks = symbols.flatMap(symbol => {
    const size = edges(ROMAN_SYMBOLS[symbol]);
    const x = end - size.start;
    end = x + size.end + ROMAN_GAP;
    return ROMAN_SYMBOLS[symbol].map(stick => ({ ...stick, x: x + stick.x }));
  });
  const middle = (end - ROMAN_GAP) / 2;
  const matches = sticks.map(stick => {
    const home = { ...stick, x: stick.x - middle };
    return { ...home, home };
  });
  return { lefts: [], matches };
}

// The matches that make a symbol whose first match is at x, or null when one is
// missing. As with slots, a match has to be turned the same way and within RANGE.
// off: how far they are from where they should be, all together.
function findSymbol(name: string, x: number, matches: Stick[], free: number[]) {
  const members: number[] = [];
  let off = 0;
  for (const stick of ROMAN_SYMBOLS[name]) {
    const distance = (i: number) => Math.hypot(x + stick.x - matches[i].x, stick.y - matches[i].y);
    const [closest] = free
      .filter(i => !members.includes(i) && rotationOf(matches[i].angle) === rotationOf(stick.angle))
      .filter(i => distance(i) <= RANGE)
      .sort((a, b) => distance(a) - distance(b));
    if (closest === undefined) return null;
    members.push(closest);
    off += distance(closest);
  }
  return { name, x, members, off };
}

// The best symbol that the free matches make: the one with the most matches, so that
// a C is not read as an L, and then the one they fit the best, so that an X is not
// read as a V.
function bestSymbol(matches: Stick[], free: number[]) {
  return Object.entries(ROMAN_SYMBOLS)
    .flatMap(([name, [first]]) =>
      // Try the symbol at every match that could be its first one.
      free
        .filter(i => rotationOf(matches[i].angle) === rotationOf(first.angle))
        .map(i => findSymbol(name, matches[i].x, matches, free))
    )
    .filter(symbol => symbol !== null)
    .sort((a, b) => b.members.length - a.members.length || a.off - b.off)
    .at(0);
}

// Which symbols the matches make, from left to right. A match that is not a part
// of any symbol has no place (null), and neither do symbols that cross each other.
export function readRoman(board: BoardState): Reading {
  // A match that does not count as moved is read where it started. Otherwise an X
  // could be made into a V by moving its matches only a little, for no move.
  const matches = board.matches.map(match => (isMoved(match, ROMAN_RANGE) ? match : match.home));
  let free = [...matches.keys()];
  const symbols: { name: string; members: number[]; start: number; end: number }[] = [];

  for (let best = bestSymbol(matches, free); best; best = bestSymbol(matches, free)) {
    const { name, x, members } = best;
    free = free.filter(i => !members.includes(i));
    // Its size when every match is exactly in place, so that one that is a little
    // off does not cross the next symbol.
    const { start, end } = edges(ROMAN_SYMBOLS[name]);
    symbols.push({ name, members, start: x + start, end: x + end });
  }

  const row = symbols
    .filter(a => !symbols.some(b => a !== b && a.start < b.end && b.start < a.end))
    .sort((a, b) => a.start - b.start);

  const places = matches.map((_, i) => {
    const symbol = row.findIndex(({ members }) => members.includes(i));
    return symbol === -1 ? null : { symbol, slot: row[symbol].members.indexOf(i) };
  });
  return { places, grids: [], found: row.map(({ name }) => name) };
}

const VALUES: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100 };

// The value of a Roman number, or null when it is not written correctly (IIII, VX, ...).
export function romanToNumber(roman: string) {
  if (!/^C{0,3}(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(roman)) return null;
  // A symbol before a bigger one is subtracted: IX = -1 + 10.
  const values = [...roman].map(symbol => VALUES[symbol]);
  return values.reduce((sum, value, i) => sum + (value < values[i + 1] ? -value : value), 0);
}

// The same as checkEquation, but with Roman numbers.
export function checkRoman(equation: string): string | null {
  const wrong = equation.match(/[IVXLC]+/g)?.find(roman => romanToNumber(roman) === null);
  if (wrong) return `${wrong} is not a Roman number.`;
  return checkEquation(equation.replace(/[IVXLC]+/g, roman => String(romanToNumber(roman))), '=');
}
