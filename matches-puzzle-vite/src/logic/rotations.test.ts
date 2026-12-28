import { expect, test } from 'vitest';
import { nextAngle, rotationOf } from './rotations';

test.each([30, 45])('a match with diagonals at %i degrees is turned all the way around in 8 steps', diagonal => {
  const angles = [0];
  for (let i = 0; i < 8; i++) angles.push(nextAngle(angles[i], diagonal));
  expect(angles[8]).toBe(0);

  const half = ['vertical', 'increasing', 'horizontal', 'decreasing'];
  expect(angles.map(rotationOf)).toEqual([...half, ...half, 'vertical']);
});
