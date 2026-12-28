import { expect, test } from 'vitest';
import { nextAngle, rotationOf } from './rotations';

test.each([20, 45])('a match with diagonals at %i degrees is turned all the way around in 8 steps', diagonal => {
  const angles = [0];
  for (let i = 0; i < 8; i++) angles.push(nextAngle(angles[i], [diagonal]));
  expect(angles[8]).toBe(0);

  const half = ['vertical', 'increasing', 'horizontal', 'decreasing'];
  expect(angles.map(rotationOf)).toEqual([...half, ...half, 'vertical']);
});

test('with diagonals at 30 and 60 degrees, a match is turned by 30 degrees', () => {
  const angles = [0];
  for (let i = 0; i < 12; i++) angles.push(nextAngle(angles[i], [30, 60]));
  expect(angles).toEqual([0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 0]);
});
