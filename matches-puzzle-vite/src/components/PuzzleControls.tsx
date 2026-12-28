type Props = {
    current: number;
    total: number;
    onNext: () => void;
};

export default function PuzzleControls({
                                           current,
                                           total,
                                           onNext
                                       }: Props) {
    return (
        <div className="puzzle-controls">
            <p>
                Puzzle {total > 0 ? current : 0} of {total}
            </p>

            <button
                type="button"
                className="submit"
                onClick={onNext}
                disabled={total === 0}
            >
                Next Puzzle
            </button>
        </div>
    );
}