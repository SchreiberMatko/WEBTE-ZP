import Board from './components/Board';
import './App.css';

function App() {
  return (
    <main className="app">
      <h1>Matches puzzle</h1>
      {/* maxMoves: how many matches may be moved. */}
      <Board symbols={['1', '0', '<', '2', '>', '3']} maxMoves={2} />
    </main>
  );
}

export default App;
