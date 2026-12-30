import { useState, useRef, useEffect, useLayoutEffect, type CSSProperties } from 'react';
import type { GameMode } from './GameModes';
import SymbolGrid from './SymbolGrid';
import Match from './Match';
import Icon from './Icon';
import { RANGE, THICKNESS, UNIT } from '../logic/slots';
import { isMoved, startBoard, type MatchState } from '../logic/row';
import { RULES, type Puzzle } from '../logic/modes';
import { nextAngle } from '../logic/rotations';
import { play } from '../logic/motion';
import { useScreenRecorder } from '../hooks/useScreenRecorder'
import './Board.css';
import { startShape } from '../logic/geometry';
import { startRoman } from '../logic/roman';

type BoardProps = {
    mode: GameMode;
    puzzle: Puzzle;
    showSolution: boolean;
    onReset: () => void;
    resetSignal: number;
};

// The longest a match is drawn, in pixels. On a small screen it is shorter, so that the
// whole board fits.
const MAX_UNIT = 150;

// How far a match can stick out of the left and right side of the board, in pixels. It is the
// space beside the board on a phone, where a new symbol would have no room without it.
const SIDE = 16;

// Draws the symbols with their slots, the matches on top of them, and the equation
// (or the shapes) they made at the last Submit under them.
function Board({ mode, puzzle, showSolution, onReset, resetSignal  }: BoardProps) {
    const { start, maxMoves, goal } = puzzle;
    const recordingAreaRef = useRef<HTMLDivElement>(null);

    const [availableWidth, setAvailableWidth] = useState(0);
    const [windowHeight, setWindowHeight] = useState(0);

    // useLayoutEffect, so the size is known before the board is drawn for the first time.
    useLayoutEffect(() => {
        const element = recordingAreaRef.current;
        if (!element) return;

        const measure = () => {
            if (element.clientWidth === 0) return; // hidden behind the page about the game
            setAvailableWidth(element.clientWidth);
            setWindowHeight(document.documentElement.clientHeight);
        };
        measure();

        const observer = new ResizeObserver(measure);
        observer.observe(element);
        window.addEventListener('resize', measure);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', measure);
        };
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

    // Solved: the matches hop one after another, from left to right.
    const solved = checked && !error && problem === null;
    useEffect(() => {
        if (!solved) return;
        recordingAreaRef.current?.querySelectorAll('.match').forEach(match => {
            const x = Number((match as HTMLElement).style.getPropertyValue('--x'));
            play(match, { translate: ['0 0', '0 -14px', '0 0'] }, 420, (x + 6) * 45);
        });
    }, [solved]);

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

    // Called when a match is let go after a drag. When it is not on the board, nothing changes, so
    // it slides back. Above and below it can be a bit outside, because it still counts in a slot there.
    function dropMatch(index: number, x: number, y: number) {
        const radians = (matches[index].angle * Math.PI) / 180;
        const halfWidth = Math.abs(Math.sin(radians)) / 2;
        const halfHeight = Math.abs(Math.cos(radians)) / 2;

        if (Math.abs(x) + halfWidth > (availableWidth / 2 + SIDE) / unitPx) return;
        if (y - halfHeight < -RANGE || y + halfHeight > rules.height + RANGE) return;
        moveMatch(index, { x, y });
    }

    function visualizeSolution(solution: string, mode: GameMode){
        let solutionVis;
        if(mode >= 2) {
            solutionVis = startShape(JSON.parse(solution));
        }
        else if(mode == 1){
            solutionVis = startRoman([...solution]);
        }
        else {
            solutionVis = startBoard([...solution]);
        }
        setBoard(solutionVis);
        setSubmitted(solutionVis);
        setChecked(false);
        setShowHint(false);
    }

    function openSolution() {
        if (puzzle.solution !== "" && puzzle.solution !== "[]") {
            visualizeSolution(puzzle.solution, mode);
            lockBoard();
        }
        setSolutionButtonOpen(true);
    }

    function closeSolution() {
        setBoard(start);
        setSubmitted(start);
        unlockBoard();
        setChecked(false);
        setShowHint(false);
        setSolutionButtonOpen(false);
        onReset();
    }

    // Tilting the phone to the left opens the solution, tilting it back closes it.
    useEffect(() => {
        if (showSolution) openSolution();
        else if (solutionButtonOpen) closeSolution();
    }, [showSolution]);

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
    // What the header, the texts, the buttons and the hint leave of the window's height for the
    // board. On a phone on its side they take less, because the buttons are beside the board.
    // It is never lower than 180px (120px), then the page scrolls instead.
    const boardHeight = windowHeight < 500 ? Math.max(120, windowHeight - 220) : Math.max(180, windowHeight - 530);
    const unitPx = availableWidth > 0
        ? Math.min(MAX_UNIT, boardHeight / rules.height, Math.max(1, (availableWidth - 32) / boardSpan))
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
        <h2 className="goal">
          Move {maxMoves} {maxMoves === 1 ? 'match' : 'matches'} to make {goal}
        </h2>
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
            unit={unitPx}
            // Burned until it is back where it started (or right clicked).
            burned={moved(match)}
            outside={places[index] === null && !touched[index]}
            onGrab={() => setGrabbed(index)}
            onRelease={() => setGrabbed(null)}
            onDrop={(dx, dy) => dropMatch(index, match.x + dx / unitPx, match.y + dy / unitPx)}
            onDragFrame={updateRecording}
            onRotate={() => moveMatch(index, { angle: nextAngle(match.angle, rules.diagonals) })}
            onReset={() => moveMatch(index, match.home)}
          />
        ))}
      </div>
      {/* role="status": a screen reader reads it out after Submit. */}
      <div role="status">
        <p className={`equation${error ? ' error' : ''}`}>{error ? 'Error' : equation}</p>
        <p className={`result${problem ? ' error' : ''}${solved ? ' success' : ''}`}>{checked && !error && (problem ?? 'Success!')}</p>
      </div>
        </div>
        {/* Right above the buttons. The room for it is always there, so opening it moves nothing. */}
        <div className="notes" aria-live="polite">
            {showHint && (
                <p className="note">
                    Hint: {puzzle.hint || 'No hint available.'}
                </p>
            )}
            {solutionButtonOpen && (
                <p className="note">
                    {(puzzle.solution ? `Hide solution to continue solving` : 'No solution available.')}
                </p>
            )}
        </div>

        <div className="board-controls">
            <button
                type="button"
                className="button button--solid"
                disabled={locked}
                onClick={() => {
                    setSubmitted(board);
                    setChecked(true);
                }}
            >
                <Icon name="check" /> Submit
            </button>

            <button
                type="button"
                className="button"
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
                <Icon name="reset" /> Reset
            </button>

            <button
                type="button"
                className="button"
                aria-pressed={showHint}
                onClick={() => setShowHint(!showHint)}
            >
                <Icon name="hint" /> Hint
            </button>

            <button
                type="button"
                className="button"
                onClick={solutionButtonOpen ? closeSolution : openSolution}
            >
                <Icon name="solution" /> {solutionButtonOpen ? 'Hide Solution' : 'Solution'}
            </button>
        </div>

        {/* One button: it starts the recording, and while it is running, stops it. */}
        <div className={`recording-controls${isRecording ? ' recording' : ''}`}>
            <button
                type="button"
                className="button"
                onClick={isRecording ? stopRecording : startRecording}
            >
                <Icon name={isRecording ? 'stop' : 'record'} /> {isRecording ? 'Stop recording' : 'Start recording'}
            </button>
        </div>

        {recordedVideo && (
            <div className="recorded-video">
                <h2>Your recording</h2>
                <video src={recordedVideo} controls />
                <a className="button" href={recordedVideo} download="my-solution.webm">
                    <Icon name="download" /> Download video
                </a>
            </div>
        )}
    </>
  );
}

export default Board;
