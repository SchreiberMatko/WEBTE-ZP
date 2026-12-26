import { expect, test } from 'vitest';
import { checkEquation } from './equation';

test.each([
  '1=1', '2+3=5', '-2+5=3', '+3=3', '2+3*4=14', '8/2/2=2', '10-2-3=5', '-2*3<0',
  '1<2<3', '10>2<3', '4=2+2=8/2', '1/3+1/3+1/3=1', '7/2>3', '05=5',
  '5>-2', '-3=-3', '-5<-2*2<-3', '1-4=-3',
])('%s is true', equation => {
  expect(checkEquation(equation)).toBeNull();
});

test.each([
  ['1=1+', 'end with a sign'],
  ['1=', 'end with a sign'],
  ['*1=1', 'only start with'],
  ['=1', 'only start with'],
  ['1+-1=0', 'in a row'],
  ['3=-3', 'not true'],
  ['3=--3', 'in a row'],
  ['3=+3', 'in a row'],
  ['3-=3', 'in a row'],
  ['3*-1<0', 'in a row'],
  ['3>=3', 'in a row'],
  ['3=-', 'end with a sign'],
  ['--1=1', 'in a row'],
  ['1+1', 'needs ='],
  ['12', 'needs ='],
  ['1=2', 'not true'],
  ['2<2', 'not true'],
  ['10<2>3', 'not true'],
  ['1<3<2', 'not true'],
  ['1/49*49<1', 'not true'],
  ['1/0>5', 'not true'],
  ['1/0=1/0', 'not true'],
])('%s gives an error: %s', (equation, message) => {
  expect(checkEquation(equation)).toContain(message);
});
