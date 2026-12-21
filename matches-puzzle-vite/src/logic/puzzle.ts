// The rules of the game. Plain functions only, no React in this file.
//
// "filled" is an array of slot ids that currently contain a match,
// for example ['0-a', '0-b', '1-h'].

// Returns a new array with one match moved. An invalid move changes nothing.
export function moveMatch(filled: string[], from: string, to: string): string[] {
  if (!filled.includes(from) || filled.includes(to)) return filled;
  return filled.map(slotId => (slotId === from ? to : slotId));
}

// A level can have more than one correct solution, reaching any of them wins.
export function isSolved(filled: string[], solutions: string[][]): boolean {
  return solutions.some(
    solution =>
      solution.length === filled.length &&
      solution.every(slotId => filled.includes(slotId))
  );
}
