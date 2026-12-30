import { gameModes, type GameMode } from './GameModes';

type Props = {
    mode: GameMode;
    onChange: (mode: GameMode) => void;
};

const MODES = [
    { value: gameModes.ARABIC, name: 'Arabic' },
    { value: gameModes.ROMAN, name: 'Roman' },
    { value: gameModes.GEOMETRY, name: 'Geometry' }
];

export default function ModeSelector({ mode, onChange }: Props) {
    return (
        <div className="modes">
            {MODES.map(({ value, name }) => (
                <button
                    key={value}
                    type="button"
                    aria-pressed={value === mode}
                    onClick={() => onChange(value)}
                >
                    {name}
                </button>
            ))}
        </div>
    );
}