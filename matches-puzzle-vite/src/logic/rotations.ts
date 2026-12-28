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
// diagonals: how far diagonal matches can lean from a standing one.
export function nextAngle(angle: number, diagonals: number[]) {
  const angles = [90, 180, 270, ...diagonals.flatMap(d => [d, 180 - d, 180 + d, 360 - d])];
  return angles.sort((a, b) => a - b).find(next => next > angle) ?? 0;
}
