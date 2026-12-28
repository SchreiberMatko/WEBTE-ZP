// How a match is turned. Angles are in degrees, 0 = standing, turned clockwise.

// vertical, horizontal, increasing (/) or decreasing (\). Turned upside down it is
// still the same line, only the head points the other way.
export function rotationOf(angle: number) {
  const turn = angle % 180;
  if (turn === 0) return 'vertical';
  if (turn === 90) return 'horizontal';
  return turn < 90 ? 'increasing' : 'decreasing';
}

// The next angle when a match is turned: standing, diagonal, lying, diagonal, ...
// diagonal: how far a diagonal match leans from a standing one.
export function nextAngle(angle: number, diagonal: number) {
  const angles = [diagonal, 90, 180 - diagonal, 180, 180 + diagonal, 270, 360 - diagonal];
  return angles.find(next => next > angle) ?? 0;
}
