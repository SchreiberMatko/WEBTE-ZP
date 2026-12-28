// The puzzles of the geometry mode, one of them is picked at random.
import { startShape } from '../logic/geometry';
import type { Puzzle } from '../logic/modes';

// Each part of a shape is [how many matches, in which direction]. Directions are in
// degrees: 0 = up, 90 = right, 180 = down, 270 = left.
// maxMoves is the least that solves the puzzle.
export const GEOMETRY_LEVELS: Puzzle[] = [
  // A big triangle.
  { start: startShape([[3, 90], [3, 330], [3, 210]]), goal: '4 triangles', maxMoves: 5 },
  // A smaller triangle.
  { start: startShape([[2, 90], [2, 330], [2, 210]]), goal: '2 triangles', maxMoves: 2 },
  // A triangle made of four triangles.
  {
    start: startShape([[2, 90], [2, 330], [2, 210], [1, 90], [1, 30], [1, 270], [1, 150]]),
    goal: '3 triangles',
    maxMoves: 2,
  },
  // A hexagon.
  { start: startShape([[1, 30], [1, 90], [1, 150], [1, 210], [1, 270], [1, 330]]), goal: '2 triangles', maxMoves: 4 },
  // A hexagon made of six triangles.
  {
    start: startShape([
      [1, 30], [1, 90], [1, 150], [1, 210], [1, 270], [1, 330],
      [2, 90], [1, 210], [2, 330], [1, 90], [2, 210],
    ]),
    goal: '4 triangles',
    maxMoves: 3,
  },
  // A long rectangle.
  { start: startShape([[3, 90], [1, 180], [3, 270], [1, 0]]), goal: '2 squares', maxMoves: 2 },
  // A big square.
  { start: startShape([[2, 90], [2, 180], [2, 270], [2, 0]]), goal: '2 squares', maxMoves: 4 },
  // Four squares.
  {
    start: startShape([[2, 90], [2, 180], [2, 270], [2, 0], [1, 90], [2, 180], [1, 270], [1, 0], [2, 90]]),
    goal: '3 squares',
    maxMoves: 3,
  },
];
