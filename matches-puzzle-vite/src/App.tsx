import { useState } from 'react';
import Board from './components/Board';
import { gameModes } from './components/Game';
import type { PlayableMode } from './logic/modes';
import './App.css';

// The puzzle of each game mode. maxMoves: how many matches may be moved.
const PUZZLES = {
  [gameModes.ARABIC]: { name: 'Arabic', symbols: [...'10<2>3'], maxMoves: 2 },
  [gameModes.ROMAN]: { name: 'Roman', symbols: [...'IV+I=XII'], maxMoves: 1 },
};
const MODES: PlayableMode[] = [gameModes.ARABIC, gameModes.ROMAN];

function App() {
  const [mode, setMode] = useState<PlayableMode>(gameModes.ARABIC);
  const { symbols, maxMoves } = PUZZLES[mode];

  return (
    <main className="app">
      <h1>Matches puzzle</h1>
      <div className="modes">
        {MODES.map(value => (
          <button key={value} type="button" aria-pressed={value === mode} onClick={() => setMode(value)}>
            {PUZZLES[value].name}
          </button>
        ))}
      </div>
      {/* The key makes a new Board for each mode, so it starts from the beginning. */}
      <Board key={mode} mode={mode} symbols={symbols} maxMoves={maxMoves} />
    </main>
  );
}

export default App;
