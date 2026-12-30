import { useEffect, useState } from 'react';
import { gameModes, type GameMode } from '../components/GameModes';

type Progress = {
    order: number[];
    position: number;
};

type AllProgress = Record<GameMode, Progress>;

const STORAGE_KEY = 'matches-puzzle-progress';

function shufflePuzzles(count: number, previousLast?: number) {
    const indexes = Array.from(
        { length: count },
        (_, index) => index
    );

    for (let i = indexes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indexes[i], indexes[j]] = [indexes[j], indexes[i]];
    }

    // if possible dont start new puzzle with the last puzzle
    if (count > 1 && indexes[0] === previousLast) {
        [indexes[0], indexes[1]] = [indexes[1], indexes[0]];
    }

    return indexes;
}

function createProgress(count: number, previousLast?: number): Progress {
    return {
        order: shufflePuzzles(count, previousLast),
        position: 0
    };
}

function isValidProgress(
    value: unknown,
    count: number
): value is Progress {
    if (!value || typeof value !== 'object') return false;

    const progress = value as Progress;

    return (
        Array.isArray(progress.order) &&
        progress.order.length === count &&
        progress.order.every(
            index => Number.isInteger(index) && index >= 0 && index < count
        ) &&
        new Set(progress.order).size === count &&
        Number.isInteger(progress.position) &&
        progress.position >= 0 &&
        (count === 0 || progress.position < count)
    );
}

function createAllProgress(counts: Record<GameMode, number>): AllProgress {
    return {
        [gameModes.ARABIC]: createProgress(counts[gameModes.ARABIC]),
        [gameModes.ROMAN]: createProgress(counts[gameModes.ROMAN]),
        [gameModes.GEOMETRY]: createProgress(counts[gameModes.GEOMETRY])
    };
}

function loadProgress(counts: Record<GameMode, number>): AllProgress {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            const parsed = JSON.parse(saved);

            return {
                [gameModes.ARABIC]: isValidProgress(
                    parsed[gameModes.ARABIC],
                    counts[gameModes.ARABIC]
                )
                    ? parsed[gameModes.ARABIC]
                    : createProgress(counts[gameModes.ARABIC]),

                [gameModes.ROMAN]: isValidProgress(
                    parsed[gameModes.ROMAN],
                    counts[gameModes.ROMAN]
                )
                    ? parsed[gameModes.ROMAN]
                    : createProgress(counts[gameModes.ROMAN]),

                [gameModes.GEOMETRY]: isValidProgress(
                    parsed[gameModes.GEOMETRY],
                    counts[gameModes.GEOMETRY]
                )
                    ? parsed[gameModes.GEOMETRY]
                    : createProgress(counts[gameModes.GEOMETRY])
            };
        }
    } catch {
        console.warn('Could not load saved progress');
    }

    return createAllProgress(counts);
}

export function usePuzzleProgress(
    counts: Record<GameMode, number>
) {
    const [progress, setProgress] = useState<AllProgress>(
        () => loadProgress(counts)
    );

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        } catch {
            console.warn('Could not save puzzle progress');
        }
    }, [progress]);

    function nextPuzzle(mode: GameMode) {
        setProgress(prev => {
            const current = prev[mode];
            const total = counts[mode];

            if (total === 0) return prev;

            if (current.position + 1 < total) {
                return {
                    ...prev,
                    [mode]: {
                        ...current,
                        position: current.position + 1
                    }
                };
            }

            return {
                ...prev,
                [mode]: createProgress(
                    total,
                    current.order[current.position]
                )
            };
        });
    }

    return {
        progress,
        nextPuzzle
    };
}