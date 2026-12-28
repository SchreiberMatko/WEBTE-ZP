import { useState, type CSSProperties } from 'react';
import SymbolGrid from './SymbolGrid';
import Match from './Match';
import { THICKNESS, UNIT } from '../logic/slots';
import { isMoved, type MatchState } from '../logic/row';
import { RULES, type PlayableMode } from '../logic/modes';
import { nextAngle } from '../logic/rotations';
import './Board.css';

type BoardProps = {
  mode: PlayableMode;
  symbols: string[];
  // How many matches the player may move away from where they started.
  maxMoves: number;
};

// Draws the symbols with their slots, the matches on top of them, and the
// equation they made at the last Submit under them.
function Board({ mode, symbols, maxMoves }: BoardProps) {
  // What is different in this game mode (see logic/modes.ts).
  const rules = RULES[mode];
  const [board, setBoard] = useState(() => rules.start(symbols));
  const { lefts, matches } = board;
  // The board as it was when Submit was last clicked. The equation and the red
  // highlights are read from this one, not from where the matches are now.
  const [submitted, setSubmitted] = useState(board);
  // Whether Submit was clicked yet. Before that, no result is shown.
  const [checked, setChecked] = useState(false);
  // The match held by the pointer, or null.
  const [grabbed, setGrabbed] = useState<number | null>(null);

  const { places, grids, found } = rules.read(submitted);
  // An error: a symbol that is not known, or a match that is not in any symbol.
  const error = found.includes(undefined) || places.includes(null);
  const equation = found.join('');
  // What is wrong with the equation, or null when it is true.
  const problem = rules.check(equation);

  // Grabbed now, or moved since the last Submit. (moveMatch makes a new object, so
  // a moved match is not the same one anymore.)
  const touched = matches.map((match, i) => i === grabbed || match !== submitted.matches[i]);
  // The symbols that have a touched match in them now.
  const now = rules.read(board).places.map(place => place?.symbol);
  const touchedNow = now.filter((symbol, i) => symbol !== undefined && touched[i]);
  // The symbols to highlight red: not known, and no match was dragged out of them
  // or into them.
  const wrong = found.map(
    (name, symbol) =>
      name === undefined &&
      !places.some((place, i) => place?.symbol === symbol && (touched[i] || touchedNow.includes(now[i])))
  );

  // Away from where it started.
  const moved = (match: MatchState) => isMoved(match, rules.range);

  function moveMatch(index: number, changes: Partial<MatchState>) {
    const newMatches = matches.map((match, i) => (i === index ? { ...match, ...changes } : match));
    // A change that would leave more than maxMoves matches moved is not made,
    // so the match goes back to where it was. A moved match can still be moved.
    if (newMatches.filter(moved).length > maxMoves) return;
    setBoard(rules.place({ lefts, matches: newMatches }, index));
  }

  const style = {
    '--unit': `${UNIT}px`,
    '--thickness': `${THICKNESS}px`,
    '--height': rules.height,
    '--diagonal': rules.diagonal,
  } as CSSProperties;

  return (
    <>
      {/* No browser menu on a right click, on the board or on a match. */}
      <div className="board" style={style} onContextMenu={event => event.preventDefault()}>
        <SymbolGrid lefts={submitted.lefts} grids={grids} wrong={wrong} />
        {matches.map((match, index) => (
          // Matches are never added, removed or reordered, so the index is a safe key.
          <Match
            key={index}
            x={match.x}
            y={match.y}
            angle={match.angle}
            // Burned until it is back where it started (or right clicked).
            burned={moved(match)}
            outside={places[index] === null && !touched[index]}
            onGrab={() => setGrabbed(index)}
            onRelease={() => setGrabbed(null)}
            onDrop={(dx, dy) => moveMatch(index, { x: match.x + dx / UNIT, y: match.y + dy / UNIT })}
            onRotate={() => moveMatch(index, { angle: nextAngle(match.angle, rules.diagonal) })}
            onReset={() => moveMatch(index, match.home)}
          />
        ))}
      </div>
      <p className={`equation${error ? ' error' : ''}`}>{error ? 'Error' : equation}</p>
      <p className={`result${problem ? ' error' : ''}`}>{checked && !error && (problem ?? 'Success!')}</p>
      <button
        type="button"
        className="submit"
        onClick={() => {
          setSubmitted(board);
          setChecked(true);
        }}
      >
        Submit
      </button>
    </>
  );
}

export default Board;
