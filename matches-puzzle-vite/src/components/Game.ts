export const gameModes = {
  ARABIC: 0,
  ROMAN: 1,
  GEOMETRY: 2,
} as const;

// One of the values above: 0, 1 or 2.
export type GameMode = (typeof gameModes)[keyof typeof gameModes];
