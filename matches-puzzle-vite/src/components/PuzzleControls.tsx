import Icon from './Icon';

type Props = {
    total: number;
    onNext: () => void;
};

export default function PuzzleControls({
                                           total,
                                           onNext
                                       }: Props) {
    return (
        <div className="puzzle-controls">
            <button
                type="button"
                className="button"
                onClick={onNext}
                disabled={total === 0}
            >
                Next Puzzle <Icon name="next" />
            </button>
        </div>
    );
}