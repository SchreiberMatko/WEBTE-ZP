import { useState } from 'react';
import Board from './components/Board';
import { gameModes, type GameMode } from './components/Game';
import { GEOMETRY_LEVELS } from './data/levels';
import type { Puzzle } from './logic/modes';
import { startRoman } from './logic/roman';
import { startBoard } from './logic/row';
import './App.css';

// The puzzles of each game mode. maxMoves: how many matches may be moved.
const PUZZLES: Record<GameMode, Puzzle[]> = {
  [gameModes.ARABIC]: [{ start: startBoard([...'10<2>3']), maxMoves: 2 }],
  [gameModes.ROMAN]: [{ start: startRoman([...'IV+I=XII']), maxMoves: 1 }],
  [gameModes.GEOMETRY]: GEOMETRY_LEVELS,
};
const MODES = [
  { value: gameModes.ARABIC, name: 'Arabic' },
  { value: gameModes.ROMAN, name: 'Roman' },
  { value: gameModes.GEOMETRY, name: 'Geometry' },
];

// A random puzzle of the mode: its place in the list, but not the same one as before.
function randomPuzzle(mode: GameMode, before?: number) {
  const others = [...PUZZLES[mode].keys()].filter(index => index !== before);
  return others[Math.floor(Math.random() * others.length)];
}

function App() {
  const [mode, setMode] = useState<GameMode>(gameModes.ARABIC);
  const [index, setIndex] = useState(0);

  return (
    <main className="app">
      <h1>Matches puzzle</h1>
      <div className="modes">
        {MODES.map(({ value, name }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === mode}
            onClick={() => {
              if (value === mode) return;
              setMode(value);
              setIndex(randomPuzzle(value));
            }}
          >
            {name}
          </button>
        ))}
        {PUZZLES[mode].length > 1 && (
          <button type="button" onClick={() => setIndex(randomPuzzle(mode, index))}>
            New puzzle
          </button>
        )}
      </div>
      {/* The key makes a new Board for each puzzle, so it starts from the beginning. */}
      <Board key={`${mode}-${index}`} mode={mode} puzzle={PUZZLES[mode][index]} />
    </main>
  );
}

export default App;
