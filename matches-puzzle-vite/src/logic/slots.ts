// Where things are. Plain functions only, no React in this file.
// Positions are in match lengths: x from the middle of the board, y from its top.
import { ROTATIONS } from './rotations';

// Sizes in pixels. Board.tsx gives UNIT and THICKNESS to the CSS too.
export const UNIT = 60; // the length of a match
export const THICKNESS = 6; // the width of a match
export const GAP = 20; // between two symbols at the start, and the smallest gap allowed

// A match, or a slot: where its middle is, and its angle in degrees
// (0 = standing with the head up, turned clockwise; it turns around its middle).
export type Stick = { x: number; y: number; angle: number };

// The 14 slots of a symbol. x is counted from the symbol's left side, y from its top.
//
//    -2-
//   0   5     7, 8   the standing match of a plus (upper, lower)
//    -3-      9      the lower minus
//   1   6     10, 11 diagonal /  (upper, lower)
//    -4-      12, 13 diagonal \  (upper, lower)
export const SLOTS: Stick[] = [
  { x: 0, y: 0.5, angle: 0 },
  { x: 0, y: 1.5, angle: 0 },
  { x: 0.5, y: 0, angle: 270 },
  { x: 0.5, y: 1, angle: 270 },
  { x: 0.5, y: 2, angle: 270 },
  { x: 1, y: 0.5, angle: 0 },
  { x: 1, y: 1.5, angle: 0 },
  { x: 0.5, y: 1, angle: 0 },
  { x: 0.5, y: 1.2, angle: 0 },
  { x: 0.5, y: 1.3, angle: 270 },
  { x: 0.5, y: 1.05, angle: 225 },
  { x: 0.5, y: 1.75, angle: 225 },
  { x: 0.5, y: 1.05, angle: 315 },
  { x: 0.5, y: 1.75, angle: 315 },
];

// vertical, horizontal, increasing or decreasing.
export function rotationOf(angle: number) {
  return Object.entries(ROTATIONS).find(([, angles]) => angles.includes(angle % 360))?.[0];
}

// How near a match has to be to a slot to count in it (between their middles).
export const RANGE = 20 / UNIT;

// Which symbol and which slot the match counts in: of the slots with the same
// rotation that are in range, the closest one. null when no slot is in range.
// lefts: where the left side of each symbol is.
export function findSlot(lefts: number[], match: Stick) {
  let closest: { symbol: number; slot: number } | null = null;
  let closestDistance = RANGE;

  for (const [symbol, left] of lefts.entries()) {
    for (const [slot, place] of SLOTS.entries()) {
      if (rotationOf(place.angle) !== rotationOf(match.angle)) continue;

      const distance = Math.hypot(left + place.x - match.x, place.y - match.y);
      if (distance <= closestDistance) {
        closest = { symbol, slot };
        closestDistance = distance;
      }
    }
  }

  return closest;
}
