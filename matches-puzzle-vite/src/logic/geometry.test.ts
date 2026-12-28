import { expect, test } from 'vitest';
import { GEOMETRY_LEVELS } from '../data/levels';
import { checkGoal, findShapes, readShapes, startShape } from './geometry';
import { isMoved, type BoardState } from './row';
import { RANGE } from './slots';

const fourTriangles = startShape([[2, 90], [2, 330], [2, 210], [1, 90], [1, 30], [1, 270], [1, 150]]);
const triangle = startShape([[1, 90], [1, 330], [1, 210]]);

// Puts some matches somewhere else: { which match: [x, y, angle] }.
const change = (board: BoardState, changes: Record<number, [number, number, number]>): BoardState => ({
  ...board,
  matches: board.matches.map((match, i) => {
    if (!changes[i]) return match;
    const [x, y, angle] = changes[i];
    return { ...match, x, y, angle };
  }),
});

test.each<[string, [number, number][]]>([
  ['1 triangle', [[2, 90], [2, 330], [2, 210]]],
  ['1 square', [[2, 90], [2, 180], [2, 270], [2, 0]]],
  ['1 rectangle', [[2, 90], [1, 180], [2, 270], [1, 0]]],
  ['1 rectangle', [[1, 120], [3, 210], [1, 300], [3, 30]]],
  ['1 hexagon', [[1, 30], [1, 90], [1, 150], [1, 210], [1, 270], [1, 330]]],
  // The walk starts in the middle of a side.
  ['1 rectangle', [[1, 90], [1, 180], [3, 270], [1, 0], [2, 90]]],
  ['1 triangle', [[1, 90], [3, 330], [3, 210], [2, 90]]],
])('it is %s', (text, path) => {
  const { found, places } = readShapes(startShape(path));
  expect(found).toEqual([text]);
  expect(places).not.toContain(null);
});

test.each<[string, [number, number][]]>([
  ['an L: 90 degrees in every corner, but six sides', [[2, 90], [1, 180], [1, 270], [1, 180], [1, 270], [2, 0]]],
  ['three sides of a square', [[1, 90], [1, 180], [1, 270]]],
  ['a triangle with a gap', [[2, 90], [2, 330], [1, 210]]],
  ['a rhombus', [[1, 90], [1, 30], [1, 270], [1, 210]]],
])('%s is not a shape', (_, path) => {
  const { found, places } = readShapes(startShape(path));
  expect(found).toEqual(['']);
  expect(places.every(place => place === null)).toBe(true);
});

test('all triangles are found where they share matches, but a split one is not counted', () => {
  expect(findShapes(fourTriangles.matches).map(shape => shape.path.length).sort()).toEqual([3, 3, 3, 3, 6]);
  expect(readShapes(fourTriangles).found).toEqual(['4 triangles']);
});

test('a match that is in no shape, or on top of another one, has no place', () => {
  const { x, y } = fourTriangles.matches[0];
  const outside = readShapes(change(fourTriangles, { 6: [3, 2, 0] }));
  expect(outside.places.flatMap((place, i) => (place ? [] : [i]))).toEqual([6]);
  const onTop = readShapes(change(fourTriangles, { 6: [x, y, 270] }));
  expect(onTop.places.flatMap((place, i) => (place ? [] : [i]))).toEqual([6]);
  expect(onTop.found).toEqual(['2 triangles']); // and not one more for the match on top
});

test('matches do not have to touch exactly', () => {
  const [a, b, c] = triangle.matches;
  const near = change(triangle, { 0: [a.x + 0.1, a.y + 0.1, 270], 1: [b.x + 0.05, b.y - 0.1, 150], 2: [c.x - 0.1, c.y, 30] });
  expect(findShapes(near.matches)).toHaveLength(1);
});

test('the shapes have to be exactly the goal', () => {
  expect(checkGoal('4 triangles', '4 triangles')).toBeNull();
  expect(checkGoal('4 triangles, 1 square', '4 triangles')).toBe('The goal is 4 triangles.');
});

// A solution of every level, with the matches where they are after the last move.
const SOLUTIONS: Record<number, [number, number, number]>[] = [
  { 2: [-0.75, 2.37, 150], 3: [-0.25, 1.5, 150], 4: [0.25, 2.37, 150], 5: [-0.5, 1.93, 270], 6: [-0.25, 2.37, 210] },
  { 1: [-0.25, 1.93, 150], 2: [0, 1.5, 270] },
  { 2: [0.25, 2.8, 330], 6: [0.75, 2.8, 210] },
  { 1: [-0.5, 1.5, 270], 2: [-0.25, 1.07, 150], 3: [-1.25, 1.93, 30], 4: [-1, 2.37, 270] },
  { 1: [-1.5, 1.5, 90], 3: [-1.25, 1.93, 30], 5: [-1.75, 1.93, 330] },
  { 1: [-0.5, 1.5, 180], 5: [0.5, 1.5, 180] },
  { 1: [-0.5, 1.5, 270], 2: [0, 1, 180], 5: [0, 2, 0], 6: [0.5, 1.5, 270] },
  { 3: [0, 0, 180], 4: [-1, 0, 0], 7: [-0.5, -0.5, 90] },
];

test.each(GEOMETRY_LEVELS.map((level, i) => ({ ...level, i })))(
  'level $i can be solved: $goal in $maxMoves moves',
  ({ start, goal, maxMoves, i }) => {
    const atStart = readShapes(start);
    expect(atStart.places).not.toContain(null);
    expect(checkGoal(atStart.found.join(''), goal)).not.toBeNull();

    const solved = change(start, SOLUTIONS[i]);
    const { found, places } = readShapes(solved);
    expect(places).not.toContain(null);
    expect(checkGoal(found.join(''), goal)).toBeNull();
    expect(solved.matches.filter(match => isMoved(match, RANGE)).length).toBeLessThanOrEqual(maxMoves);
  }
);
