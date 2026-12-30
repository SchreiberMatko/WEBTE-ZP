import { gameModes, type GameMode } from '../components/GameModes';
import puzzlesData from '../data/Puzzles_Definitions.json';
import type { Puzzle } from './modes';

import { startRoman } from './roman';
import { startBoard } from './row';
import { startShape } from './geometry';

type GeometryPuzzleData = {
    shapes: [number, number][];
    goal: string;
    maxMoves: number;
    hint: string;
    solution: [number, number][];
};

export const PUZZLES: Record<GameMode, Puzzle[]> = {
    [gameModes.ARABIC]: puzzlesData.arabic.map(p => ({
        start: startBoard([...p.start]),
        goal: p.goal,
        maxMoves: p.maxMoves,
        hint: p.hint,
        solution: p.solution.split(" OR ")[0]
    })),

    [gameModes.ROMAN]: puzzlesData.roman.map(p => ({
        start: startRoman([...p.start]),
        goal: p.goal,
        maxMoves: p.maxMoves,
        hint: p.hint,
        solution: p.solution.split(" OR ")[0]
    })),

    [gameModes.GEOMETRY]: (puzzlesData.geometry as GeometryPuzzleData[]).map(p => ({
        start: startShape(p.shapes),
        goal: p.goal,
        maxMoves: p.maxMoves,
        hint: p.hint,
        solution: JSON.stringify(p.solution)
    }))
};