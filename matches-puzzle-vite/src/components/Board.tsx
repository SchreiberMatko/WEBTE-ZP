import { useState, useRef, useEffect,  type CSSProperties } from 'react';
import type { GameMode } from './GameModes';
import SymbolGrid from './SymbolGrid';
import Match from './Match';
import { THICKNESS, UNIT } from '../logic/slots';
import { isMoved, type MatchState } from '../logic/row';
import { RULES, type Puzzle } from '../logic/modes';
import { nextAngle } from '../logic/rotations';
import { useScreenRecorder } from '../hooks/useScreenRecorder'
import './Board.css';
import { startShape } from '../logic/geometry';

type BoardProps = {
    mode: GameMode;
    puzzle: Puzzle;
    showSolution: boolean;
    onReset: () => void;
    resetSignal: number;
};

// Draws the symbols with their slots, the matches on top of them, and the equation
// (or the shapes) they made at the last Submit under them.
function Board({ mode, puzzle, showSolution, onReset, resetSignal  }: BoardProps) {
    const { start, maxMoves, goal } = puzzle;
    const [visualizedSolution, setVisualizedSolution] = useState("");
    const recordingAreaRef = useRef<HTMLDivElement>(null);

    const [availableWidth, setAvailableWidth] = useState(0);

    useEffect(() => {
        const element = recordingAreaRef.current;
        if (!element) return;

        const observer = new ResizeObserver(entries => {
            setAvailableWidth(entries[0].contentRect.width);
        });

        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    const {
        isRecording,
        recordedVideo,
        startRecording,
        stopRecording,
        updateRecording,
    } = useScreenRecorder(recordingAreaRef);


    // What is different in this game mode (see logic/modes.ts).
    const rules = RULES[mode];
    const [board, setBoard] = useState(start);
    const { lefts, matches } = board;
    // The board as it was when Submit was last clicked. The equation and the red
    // highlights are read from this one, not from where the matches are now.
    const [submitted, setSubmitted] = useState(board);
    // Whether Submit was clicked yet. Before that, no result is shown.
    const [checked, setChecked] = useState(false);
    // The match held by the pointer, or null.
    const [grabbed, setGrabbed] = useState<number | null>(null);
    // While the board is locked, the player can not move the matches.
    const [locked, setLocked] = useState(false);

        useEffect(() => {
            if (isRecording) {
                updateRecording();
            }
        }, [board, submitted, checked]);

        useEffect(() => {
            if (resetSignal === 0) return;

            setBoard(start);
            setSubmitted(start);
            unlockBoard();
            setChecked(false);
            setShowHint(false);
            setSolutionButtonOpen(false);
            onReset();
        }, [resetSignal]);

    const { places, grids, found } = rules.read(submitted);
    // An error: a symbol that is not known, or a match that is not in any symbol.
    const error = found.includes(undefined) || places.includes(null);
    const equation = found.join('');
    // What is wrong with the equation, or null when the puzzle is solved.
    const problem = rules.check(equation, goal);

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

    // For hint and solution buttons
    const [showHint, setShowHint] = useState(false);
    const [solutionButtonOpen, setSolutionButtonOpen] = useState(false);

    function lockBoard() {
        setLocked(true);
    }

    function unlockBoard() {
        setLocked(false);
    }

    function moveMatch(index: number, changes: Partial<MatchState>) {
        if (locked) return;
        const newMatches = matches.map((match, i) => (i === index ? { ...match, ...changes } : match));
        // A change that would leave more than maxMoves matches moved is not made,
        // so the match goes back to where it was. A moved match can still be moved.
        if (newMatches.filter(moved).length > maxMoves) return;
        setBoard(rules.place({ lefts, matches: newMatches }, index));
    }

    function visualizeSolution(solution: string, mode: GameMode){

        if(mode >= 2) {
            const shapeSolution = startShape(JSON.parse(solution));
            setBoard(shapeSolution);
            setSubmitted(shapeSolution);
            lockBoard();
            setChecked(false);
            setShowHint(false);
            return "hide solution to continue";
        }
        return "Solution: " + solution;
    }

    const symbolWidth = 1 + THICKNESS / UNIT;

    const matchExtents = matches.map(match => {
        const radians = (match.angle * Math.PI) / 180;

        const extent = (
            Math.abs(Math.cos(radians)) * THICKNESS +
            Math.abs(Math.sin(radians)) * UNIT
        ) / (2 * UNIT);

        return {
            min: match.x - extent,
            max: match.x + extent,
        };
    });

    const allLefts = [...lefts, ...submitted.lefts];

    const minX = Math.min(
        0,
        ...allLefts,
        ...matchExtents.map(match => match.min),
    );

    const maxX = Math.max(
        0,
        ...allLefts.map(left => left + symbolWidth),
        ...matchExtents.map(match => match.max),
    );

    const boardSpan = Math.max(1, maxX - minX);
    const unitPx = availableWidth > 0
        ? Math.min(UNIT, Math.max(1, (availableWidth - 32) / boardSpan))
        : UNIT;

    const style = {
        '--unit': `${unitPx}px`,
        '--thickness': `${THICKNESS / UNIT * unitPx}px`,
        '--height': rules.height,
        '--diagonal': Math.min(...rules.diagonals),
    } as CSSProperties;

  return (
    <>
        <div ref={recordingAreaRef} className="recording-area">
      {goal && (
        <p className="goal">
          Move {maxMoves} matches to make {goal}
        </p>
      )}
      {/* No browser menu on a right click, on the board or on a match. */}
      <div className={`board${locked ? ' locked' : ''}`} style={style} onContextMenu={event => event.preventDefault()}>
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
            onDrop={(dx, dy) => moveMatch(index, {x: match.x + dx / unitPx, y: match.y + dy / unitPx})}
            onDragFrame={updateRecording}
            onRotate={() => moveMatch(index, { angle: nextAngle(match.angle, rules.diagonals) })}
            onReset={() => moveMatch(index, match.home)}
          />
        ))}
      </div>
      <p className={`equation${error ? ' error' : ''}`}>{error ? 'Error' : equation}</p>
      <p className={`result${problem ? ' error' : ''}`}>{checked && !error && (problem ?? 'Success!')}</p>
        </div>
        {showHint && (
            <p className="hint">
                Hint: {puzzle.hint || 'No hint available.'}
            </p>
        )}

        {(showSolution || solutionButtonOpen) && (
            <p className="solution">
                { visualizedSolution || 'No solution available.'}
            </p>
        )}
        <div className="board-controls">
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

            <button
                type="button"
                className="submit"
                onClick={() => {
                    unlockBoard();
                    setBoard(start);
                    setSubmitted(start);
                    unlockBoard();
                    setChecked(false);
                    setShowHint(false);
                    setSolutionButtonOpen(false);
                    onReset();
                }}
            >
                Reset
            </button>

            <button
                type="button"
                className="submit"
                onClick={() => setShowHint(!showHint)}
            >
                Hint
            </button>

            <button
                type="button"
                className="submit"
                onClick={() => {
                    if(puzzle.solution == ""){
                        setVisualizedSolution("");
                    }
                    else if(mode == 2){
                        if(JSON.parse(puzzle.solution) == ""){
                            setVisualizedSolution("");
                        }
                        else if (!solutionButtonOpen) {
                            setVisualizedSolution(visualizeSolution(puzzle.solution, mode));
                            lockBoard();
                        }
                        else {
                            setBoard(start);
                            setSubmitted(start);
                            unlockBoard();
                            setChecked(false);
                            setShowHint(false);
                            setSolutionButtonOpen(false);
                            onReset();
                        }
                    }
                    setSolutionButtonOpen(!solutionButtonOpen)}}
            >
                {solutionButtonOpen ? 'Hide Solution' : 'Solution'}
            </button>
        </div>

        <div className="recording-controls">
            <button
                type="button"
                className="submit"
                onClick={startRecording}
                disabled={isRecording}
            >
                Start recording
            </button>

            <button
                type="button"
                className="submit"
                onClick={stopRecording}
                disabled={!isRecording}
            >
                Stop recording
            </button>
        </div>
        {recordedVideo && (
            <div className="recorded-video submit">
                <h3>Your recording</h3>
                <video src={recordedVideo} controls />
                <a href={recordedVideo} download="my-solution.webm">
                    Download video
                </a>
            </div>
        )}
    </>
  );
}

export default Board;
