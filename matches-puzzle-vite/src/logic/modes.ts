// What is different in each game mode. Board.tsx uses these and is the same for all.
import { gameModes } from '../components/GameModes';
import { checkEquation } from './equation';
import { checkGoal, GEOMETRY_HEIGHT, readShapes } from './geometry';
import { checkRoman, ROMAN_DIAGONAL, ROMAN_RANGE, readRoman } from './roman';
import { placeMatch, readRow, type BoardState, type Reading } from './row';
import { RANGE } from './slots';

// One puzzle, in any game mode.
export type Puzzle = {
  // The board at the start.
  start: BoardState;
  // How many matches the player may move away from where they started.
  maxMoves: number;
  // What to make, only in the geometry mode. For example "4 triangles".
  goal?: string;
  //hint for the problem
  hint?: string;
  // Solution to the problem
  solution: string;
};

type Rules = {
  // How many matches high the board is.
  height: number;
  // How far diagonal matches can lean from a standing one, in degrees.
  diagonals: number[];
  // How near to its start a match does not count as moved, in match lengths.
  range: number;
  // Called after the match at "index" was moved, turned or put back.
  place: (board: BoardState, index: number) => BoardState;
  // Which symbols or shapes the matches make.
  read: (board: BoardState) => Reading;
  // What is wrong with the equation or the shapes, or null when the puzzle is solved.
  check: (text: string, goal?: string) => string | null;
};

const arabic: Rules = {
  height: 2,
  diagonals: [45],
  range: RANGE, // it would count in its first slot again
  place: placeMatch,
  read: readRow,
  check: equation => checkEquation(equation),
};
const roman: Rules = {
  height: 1,
  diagonals: [ROMAN_DIAGONAL],
  range: ROMAN_RANGE,
  place: board => board,
  read: readRoman,
  check: checkRoman,
};
const geometry: Rules = {
  height: GEOMETRY_HEIGHT,
  diagonals: [30, 60], // for the corners of triangles, squares and hexagons
  range: RANGE,
  place: board => board,
  read: readShapes,
  check: checkGoal,
};

export const RULES = {
  [gameModes.ARABIC]: arabic,
  [gameModes.ROMAN]: roman,
  [gameModes.GEOMETRY]: geometry,
};
