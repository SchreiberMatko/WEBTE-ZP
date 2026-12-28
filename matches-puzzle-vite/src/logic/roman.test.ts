import { expect, test } from 'vitest';
import { checkRoman, readRoman, ROMAN_RANGE, romanToNumber, startRoman } from './roman';
import { isMoved, type BoardState } from './row';
import { UNIT, type Stick } from './slots';

const read = (symbols: string) => readRoman(startRoman([...symbols])).found.join('');

test.each(['I', 'V', 'X', 'L', 'C', '+', '-', '/', '=', 'IX+I=XII', 'XXXVIII', 'CLXVI/II=LXXXIII', 'XCIV-XL=LIV', 'C/L-I=I', 'V-V/V=IV'])(
  '%s is read back from its matches',
  symbols => expect(read(symbols)).toBe(symbols)
);

test.each([['I', 1], ['V', 1 + 1], ['X', 2], ['L', 2], ['C', 3], ['+', 2], ['-', 1], ['/', 1], ['=', 2]])(
  '%s is made of %i matches',
  (symbol, count) => expect(startRoman([symbol]).matches).toHaveLength(count)
);

test('every number from 1 to 399 can be read, and only one way', () => {
  const all = new Map<number, string>();
  const letters = 'IVXLC';
  const add = (roman: string) => {
    const value = roman && romanToNumber(roman);
    if (value) {
      expect(all.has(value)).toBe(false);
      all.set(value, roman);
    }
    // The longest one is CCCLXXXVIII. Only go on from something that can still be correct.
    if (roman.length < 11 && !/(.)\1{3}|[VL].*[VL].*[VL]/.test(roman) && /^C{0,4}X?[LC]?X{0,4}I?[VX]?I{0,4}$/.test(roman))
      for (const letter of letters) add(roman + letter);
  };
  add('');
  expect(all.size).toBe(399);
  expect(all.get(94)).toBe('XCIV');
  expect(all.get(388)).toBe('CCCLXXXVIII');
});

test.each(['IX+I=X', 'XI+I=XII', 'X/II=V', 'C-L=L', '-I+V=IV', 'IV=II+II=VIII/II', 'I-V=-IV'])('%s is true', equation => {
  expect(checkRoman(equation)).toBeNull();
});

test.each([
  ['IX+I=XII', 'not true'],
  ['IIII=IV', 'IIII is not a Roman number'],
  ['VX=V', 'VX is not a Roman number'],
  ['IC=C', 'IC is not a Roman number'],
  ['X+=X', 'in a row'],
  ['X=', 'end with a sign'],
  ['/X=X', 'only start with'],
  ['X+I', 'The equation needs =.'],
])('%s gives an error: %s', (equation, message) => {
  expect(checkRoman(equation)).toContain(message);
});

test('a match outside of the row, or across a symbol, has no place', () => {
  const board = startRoman(['I', '+', 'V']);
  const move = (index: number, x: number, y: number) =>
    readRoman({ ...board, matches: board.matches.map((m, i) => (i === index ? { ...m, x, y } : m)) });

  expect(move(0, 0, 3).places[0]).toBeNull();
  expect(move(0, 0, 3).found.join('')).toBe('+V');
  // The I in the middle of the V: neither of them can be read.
  const v = (board.matches[3].x + board.matches[4].x) / 2;
  expect(move(0, v, 0.5).found.join('')).toBe('+');
  expect(move(0, v, 0.5).places).toEqual([null, { symbol: 0, slot: 0 }, { symbol: 0, slot: 1 }, null, null]);
});

test('X and V are told apart by how far their matches are from each other', () => {
  // The "/" of an X, moved to the right by some pixels.
  const board = startRoman(['X']);
  const read = (px: number) => {
    const [first, second] = board.matches;
    return readRoman({ ...board, matches: [first, { ...second, x: second.x + px / UNIT }] }).found.join('');
  };
  expect([0, 5, 10].map(read)).toEqual(['X', 'X', 'X']); // not moved yet
  expect([11, 20, 40].map(read)).toEqual(['V', 'V', 'V']);
});

test('an X does not become a V when neither of its matches counts as moved', () => {
  const board = startRoman(['X']);
  const matches = board.matches.map((m, i) => ({ ...m, x: m.x + (i === 0 ? -10 : 10) / UNIT }));
  expect(matches.some(m => isMoved(m, ROMAN_RANGE))).toBe(false);
  expect(readRoman({ ...board, matches }).found).toEqual(['X']);
});

// There is space to make a symbol into another one. The symbols next to it must not
// be crossed, and still be read.
const change = (board: BoardState, changes: Record<number, Partial<Stick>>) =>
  readRoman({ ...board, matches: board.matches.map((m, i) => ({ ...m, ...changes[i] })) }).found.join('');

// Also when the matches are dropped some pixels off.
test.each([-15, 0, 15])('an I has space to become +, and at the end also L and C (%i px off)', px => {
  const board = startRoman([...'==II']); // the first two matches (0, 1) are the ones to add
  const [a, b] = [4, 5].map(i => board.matches[i].x + px / UNIT);
  const top = { x: b + 0.5, y: 0 };
  const bottom = { x: b + 0.5, y: 1 };

  expect(change(board, { 0: { x: a, y: 0.5 } })).toBe('-=+I');
  expect(change(board, { 0: { x: b, y: 0.5 } })).toBe('-=I+');
  expect(change(board, { 0: bottom })).toBe('-=IL');
  expect(change(board, { 0: top, 1: bottom })).toBe('=IC');
});

test('X and / have space to become V, to both sides', () => {
  const [left, right] = startRoman(['V']).matches;
  const width = right.x - left.x;
  const xx = startRoman([...'=XX=']);
  const x = (i: number) => xx.matches[i].x;

  expect(change(xx, { 3: { x: x(3) + width } })).toBe('=VX=');
  expect(change(xx, { 4: { x: x(4) - width } })).toBe('=XV=');
  expect(change(xx, { 2: { x: x(2) - width }, 5: { x: x(5) + width } })).toBe('=VV=');

  const slash = startRoman([...'=/=X']);
  expect(change(slash, { 5: { x: slash.matches[2].x - width } })).toBe('=V=/');
  expect(change(slash, { 5: { x: slash.matches[2].x } })).toBe('=X=/');
});
