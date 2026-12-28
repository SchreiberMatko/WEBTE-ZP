// What is different in each game mode. Board.tsx uses these and is the same for all.
import { gameModes } from '../components/Game';
import { checkEquation } from './equation';
import { checkRoman, ROMAN_DIAGONAL, ROMAN_RANGE, readRoman, startRoman } from './roman';
import { placeMatch, readRow, startBoard, type BoardState, type Reading } from './row';
import { RANGE } from './slots';

type Rules = {
  // How many matches high the symbols are.
  height: number;
  // How far a diagonal match leans from a standing one, in degrees.
  diagonal: number;
  // How near to its start a match does not count as moved, in match lengths.
  range: number;
  // The board at the start.
  start: (symbols: string[]) => BoardState;
  // Called after the match at "index" was moved, turned or put back.
  place: (board: BoardState, index: number) => BoardState;
  // Which symbols the matches make.
  read: (board: BoardState) => Reading;
  // What is wrong with the equation, or null when it is true.
  check: (equation: string) => string | null;
};

const arabic: Rules = {
  height: 2,
  diagonal: 45,
  range: RANGE, // it would count in its first slot again
  start: startBoard,
  place: placeMatch,
  read: readRow,
  check: checkEquation,
};
const roman: Rules = {
  height: 1,
  diagonal: ROMAN_DIAGONAL,
  range: ROMAN_RANGE,
  start: startRoman,
  place: board => board,
  read: readRoman,
  check: checkRoman,
};

// TODO: gameModes.GEOMETRY
export const RULES = {
  [gameModes.ARABIC]: arabic,
  [gameModes.ROMAN]: roman,
};

// The game modes that can be played.
export type PlayableMode = keyof typeof RULES;
