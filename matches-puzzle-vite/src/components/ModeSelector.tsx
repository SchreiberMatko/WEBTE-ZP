import type { CSSProperties } from 'react';
import { gameModes, type GameMode } from './GameModes';

type Props = {
    mode: GameMode;
    onChange: (mode: GameMode) => void;
    // Which puzzle each mode is on, and how many it has.
    puzzles: Record<GameMode, { current: number; total: number }>;
};

const MODES = [
    { value: gameModes.ARABIC, name: 'Arabic' },
    { value: gameModes.ROMAN, name: 'Roman' },
    { value: gameModes.GEOMETRY, name: 'Geometry' }
];

export default function ModeSelector({ mode, onChange, puzzles }: Props) {
    // --index moves the black marker over the chosen mode (see App.css).
    const index = MODES.findIndex(({ value }) => value === mode);

    return (
        <ul className="modes" aria-label="Game mode" style={{ '--index': index } as CSSProperties}>
            {MODES.map(({ value, name }) => (
                <li key={value}>
                    <button
                        type="button"
                        className="mode"
                        aria-pressed={value === mode}
                        onClick={() => onChange(value)}
                    >
                        <span className="mode__name">{name}</span>{' '}
                        <span className="mode__puzzle">
                            Puzzle {puzzles[value].current} of {puzzles[value].total}
                        </span>
                    </button>
                </li>
            ))}
        </ul>
    );
}