// The geometry game mode. Plain functions only, no React in this file.
//
// The shapes are found by walking from match to match, until the walk is back at
// the match where it started.
import { isMoved, type BoardState, type Reading } from './row';
import { RANGE, type Stick } from './slots';

// How many matches high the board is.
export const GEOMETRY_HEIGHT = 3;

// How many sides a shape has when the walk turns this much in every corner.
const SIDES: Record<number, number> = { 120: 3, 90: 4, 60: 6 };

const NAMES = ['triangle', 'square', 'rectangle', 'hexagon'];

// One match length in a direction (0 = up, turned clockwise, like the matches).
function step(direction: number) {
  const turn = (direction * Math.PI) / 180;
  return { x: Math.sin(turn), y: -Math.cos(turn) };
}

// Draws a shape like with a pen, and puts it in the middle of the board. Each part of
// the path is [how many matches, in which direction]. Going over a match again does
// not add another one. A negative number of matches moves the pen without drawing.
export function startShape(path: [number, number][]): BoardState {
  const pen = { x: 0, y: 0 };
  const points = [{ ...pen }];
  const sticks: Stick[] = [];

  for (const [count, angle] of path) {
    const { x, y } = step(angle);
    for (let i = 0; i < Math.abs(count); i++) {
      const stick = { x: pen.x + x / 2, y: pen.y + y / 2, angle };
      if (count > 0 && !sticks.some(s => Math.hypot(s.x - stick.x, s.y - stick.y) < 0.01)) sticks.push(stick);
      pen.x += x;
      pen.y += y;
      points.push({ ...pen });
    }
  }

  const middle = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2;
  const left = middle(points.map(p => p.x));
  const top = middle(points.map(p => p.y)) - GEOMETRY_HEIGHT / 2;
  const matches = sticks.map(stick => {
    const home = { ...stick, x: stick.x - left, y: stick.y - top };
    return { ...home, home };
  });
  return { lefts: [], matches };
}

// A match walked along one way: from which point to which one, and in which direction.
type Way = { match: number; from: number; to: number; direction: number };

// Both ways along every match. Ends within RANGE of each other are the same point.
function findWays(matches: Stick[]): Way[] {
  const ends = matches.flatMap(({ x, y, angle }) => {
    const half = step(angle);
    return [-0.5, 0.5].map(side => ({ x: x + half.x * side, y: y + half.y * side }));
  });
  let points = ends.map((_, i) => i);
  ends.forEach((a, i) =>
    ends.slice(0, i).forEach((b, j) => {
      const [old, same] = [points[i], points[j]];
      if (Math.hypot(a.x - b.x, a.y - b.y) <= RANGE) points = points.map(p => (p === old ? same : p));
    })
  );

  const ways: Way[] = [];
  matches.forEach(({ angle }, match) => {
    const [from, to] = [points[2 * match], points[2 * match + 1]];
    // A match on top of another one is not a part of any shape.
    if (ways.some(way => way.from === from && way.to === to)) return;
    ways.push({ match, from, to, direction: angle }, { match, from: to, to: from, direction: angle + 180 });
  });
  return ways;
}

// What the walk remembers. Every fork has its own.
type Loop = {
  first: Way;
  // Every match so far, the last one is where the walk is now.
  path: Way[];
  // The lengths of the finished sides.
  sides: number[];
  // The side the walk is on: its first match, and its length so far.
  sideStart: Way;
  side: number;
  // How much it turned in every corner (minus = to the left), 0 before the first corner.
  corner: number;
};

export type Shape = { name: string; corner: number; path: Way[] };

// Whether the last side fits the ones before it. With 90 degree corners it has to be
// as long as the opposite side, otherwise as long as the previous side.
function addsUp(sides: number[], corner: number) {
  const other = sides.at(Math.abs(corner) === 90 ? -3 : -2);
  return other === undefined || other === sides.at(-1);
}

// All triangles, squares, rectangles and hexagons that the matches make.
export function findShapes(matches: Stick[]): Shape[] {
  const ways = findWays(matches);
  const started = new Set<Way>();
  const shapes = new Map<string, Shape>();

  // Starts a new loop, as if this match was the first one.
  function start(first: Way) {
    if (started.has(first)) return;
    started.add(first);
    walk({ first, path: [first], sides: [], sideStart: first, side: 1, corner: 0 });
  }

  function walk(loop: Loop) {
    const now = loop.path[loop.path.length - 1];

    // Every match touching the end of this one is a fork. When there is none, the
    // walk ends here.
    for (const next of ways.filter(way => way.from === now.to && way.match !== now.match)) {
      // From -180 to 180, minus = to the left.
      const turn = ((next.direction - now.direction + 540) % 360) - 180;
      const path = [...loop.path, next];

      // The same rotation: still the same side.
      if (turn === 0) {
        walk({ ...loop, path, side: loop.side + 1 });
        continue;
      }

      // A corner: the side is finished. When it does not fit the loop, that side is
      // the first one of a new loop.
      const sides = [...loop.sides, loop.side];
      const corner = loop.corner || turn;
      const count = SIDES[Math.abs(corner)];
      if (!count || turn !== corner || !addsUp(sides, corner)) start(loop.sideStart);
      else if (sides.length < count) walk({ ...loop, path, sides, sideStart: next, side: 1, corner });
      else if (next === loop.first) {
        // Back at the first match.
        const name = count === 3 ? 'triangle' : count === 6 ? 'hexagon' : sides[0] === sides[1] ? 'square' : 'rectangle';
        const key = loop.path.map(way => way.match).sort((a, b) => a - b).join();
        shapes.set(key, { name, corner, path: loop.path });
      }
    }
  }

  // Then the matches that are not a part of any shape yet. The ones that are still in
  // none at the end are only lines.
  for (const way of ways) {
    if (![...shapes.values()].some(({ path }) => path.some(({ match }) => match === way.match))) start(way);
  }
  return [...shapes.values()];
}

// Whether other matches split a shape into smaller ones: another shape shares a match
// with it, and also has a match inside it. The big triangle made of four small ones
// is split, so it is not counted.
function isSplit(shape: Shape, shapes: Shape[], matches: Stick[]) {
  // Inside = on the side to which the walk turns, for every match of the shape.
  const inside = ({ x, y }: Stick) =>
    shape.path.every(({ match, direction }) => {
      const side = step(direction + 90 * Math.sign(shape.corner));
      return (x - matches[match].x) * side.x + (y - matches[match].y) * side.y > 0.1;
    });
  const own = shape.path.map(({ match }) => match);
  return shapes.some(
    ({ path }) => path.some(({ match }) => own.includes(match)) && path.some(({ match }) => inside(matches[match]))
  );
}

// The shapes as a text, for example "2 triangles, 1 square". A match that is not a part
// of any shape is only a line, it has no place (null).
export function readShapes(board: BoardState): Reading {
  // As in the Roman mode, a match that does not count as moved is read where it started.
  const matches = board.matches.map(match => (isMoved(match, RANGE) ? match : match.home));
  const shapes = findShapes(matches);
  const places = matches.map((_, i) => {
    const symbol = shapes.findIndex(({ path }) => path.some(({ match }) => match === i));
    return symbol === -1 ? null : { symbol, slot: 0 };
  });

  const counted = shapes.filter(shape => !isSplit(shape, shapes, matches));
  const text = NAMES.flatMap(name => {
    const count = counted.filter(shape => shape.name === name).length;
    return count ? [`${count} ${name}${count > 1 ? 's' : ''}`] : [];
  }).join(', ');
  return { places, grids: [], found: [text] };
}

// The shapes have to be exactly the goal, nothing more.
export function checkGoal(shapes: string, goal?: string): string | null {
  return shapes === goal ? null : `The goal is ${goal}.`;
}
