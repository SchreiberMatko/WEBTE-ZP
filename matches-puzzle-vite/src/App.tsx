import { useEffect, useState } from 'react';
import About from './components/About';
import Board from './components/Board';
import Help from './components/Help';
import Logo from './components/Logo';
import ModeSelector from './components/ModeSelector';
import PuzzleControls from './components/PuzzleControls';
import { gameModes, type GameMode } from './components/GameModes.ts';
import { PUZZLES } from './logic/puzzles';
import { usePuzzleProgress } from './hooks/usePuzzleProgress';
import './App.css';
import './print.css';
import DeviceSensors, {
    requestSensorPermission
} from './components/DeviceSensors.tsx';

function App() {
    const [mode, setMode] = useState<GameMode>(gameModes.ARABIC);

    const counts: Record<GameMode, number> = {
        [gameModes.ARABIC]: PUZZLES[gameModes.ARABIC].length,
        [gameModes.ROMAN]: PUZZLES[gameModes.ROMAN].length,
        [gameModes.GEOMETRY]: PUZZLES[gameModes.GEOMETRY].length
    };

    const { progress, nextPuzzle } = usePuzzleProgress(counts);

    const currentProgress = progress[mode];
    const currentIndex = currentProgress.order[currentProgress.position];

    const totalPuzzles = counts[mode];

    // For the line under the name of each mode.
    const puzzlesOf = (value: GameMode) => ({
        current: counts[value] > 0 ? progress[value].position + 1 : 0,
        total: counts[value]
    });

    const [isTilted, setIsTilted] = useState(false);
    const [resetSignal, setResetSignal] = useState(0);
    // Enable sensors only after user permission
    const [sensorsEnabled, setSensorsEnabled] = useState(false);

// Enable Sensors button
    const handleEnableSensors = async () => {
        const granted = await requestSensorPermission({
            tilt: true,
            shake: true
        });

        if (!granted) {
            alert('Motion sensor permission was not granted. Please allow access and try again.');
            return;
        }

        setSensorsEnabled(true);
    };

    // The page about the game has its own address (#about), so the link in the "How to play" tab
    // and the back button of the browser work.
    const [showAbout, setShowAbout] = useState(location.hash === '#about');
    useEffect(() => {
        const update = () => setShowAbout(location.hash === '#about');
        window.addEventListener('hashchange', update);
        return () => window.removeEventListener('hashchange', update);
    }, []);

    return (
        <div className="app">
            <header className="site-header">
                <h1 className="title">Matches puzzle</h1>
                <Logo />
                <ModeSelector
                    mode={mode}
                    onChange={value => {
                        setMode(value);
                        if (showAbout) location.hash = ''; // back to the game
                    }}
                    puzzles={{
                        [gameModes.ARABIC]: puzzlesOf(gameModes.ARABIC),
                        [gameModes.ROMAN]: puzzlesOf(gameModes.ROMAN),
                        [gameModes.GEOMETRY]: puzzlesOf(gameModes.GEOMETRY)
                    }}
                />
            </header>

            <DeviceSensors
                enabled={sensorsEnabled && !showAbout}
                onTiltLeft={setIsTilted}
                onShake={() => {
                    setIsTilted(false);
                    setResetSignal(prev => prev + 1);
                }}
            />

            {showAbout && <About />}

            {/* Only hidden, so the moved matches are still there after coming back. */}
            <main className="main" hidden={showAbout}>
                <Help />

                <section className="stage" aria-label="Game">
                    <div className="stage__surface" aria-hidden="true" />

                    {totalPuzzles > 0 && (
                        <Board
                            key={`${mode}-${currentIndex}`}
                            mode={mode}
                            puzzle={PUZZLES[mode][currentIndex]}
                            showSolution={isTilted}
                            onReset={() => setIsTilted(false)}
                            resetSignal={resetSignal}
                        />
                    )}

                    <PuzzleControls
                        total={totalPuzzles}
                        onNext={() => nextPuzzle(mode)}
                    />
                </section>

                <div className="sensor-instructions">
                    <p><strong>Mobile Sensors Controls</strong></p>

                    {!sensorsEnabled ? (
                        <button
                            type="button"
                            onClick={handleEnableSensors}
                        >
                            ENABLE SENSORS
                        </button>
                    ) : (
                        <p><strong>Motion sensors enabled!</strong></p>
                    )}

                    <p>For better playing experience tilt your phone sideways to the right.</p>
                    <p>Shake will reset puzzle.</p>
                    <p>Tilt to left will reveal answer.</p>
                </div>
            </main>

            <footer className="site-footer">
                <p>© 2026 Matej Schreiber, Martin Pupava · WEBTE1</p>
                <p>React 19 · Vite · Open Props · html2canvas</p>
            </footer>
        </div>
    );
}

export default App;