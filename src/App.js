import React, { useMemo, useState } from 'react';
import GameCanvas from './components/GameCanvas';
import UserPanel from './components/UserPanel';
import './styles/Global.css';

const App = () => {
  const [players, setPlayers] = useState([]);
  const [winningRanks, setWinningRanks] = useState([1]);
  const [finishOrder, setFinishOrder] = useState([]);
  const [winners, setWinners] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [roundId, setRoundId] = useState(0);

  const winnerLookup = useMemo(() => new Set(winningRanks), [winningRanks]);

  const handleStart = (config) => {
    setPlayers(config.players);
    setWinningRanks(config.winningRanks);
    setFinishOrder([]);
    setWinners([]);
    setIsRunning(true);
    setRoundId((prev) => prev + 1);
  };

  const handleReset = () => {
    setIsRunning(false);
    setFinishOrder([]);
    setWinners([]);
  };

  const handleFinish = ({ name, rank }) => {
    setFinishOrder((prev) => {
      if (prev.some((entry) => entry.name === name)) return prev;
      const updated = [...prev, { name, rank }];

      const qualified = updated
        .filter((entry) => winnerLookup.has(entry.rank))
        .sort((a, b) => a.rank - b.rank);

      setWinners(qualified);

      if (updated.length === players.length) {
        setIsRunning(false);
      }

      return updated;
    });
  };

  return (
    <div className="app-shell">
      <UserPanel
        onStart={handleStart}
        onReset={handleReset}
        isRunning={isRunning}
        finishOrder={finishOrder}
        winners={winners}
      />
      <GameCanvas
        key={roundId}
        players={players}
        winningRanks={winningRanks}
        isRunning={isRunning}
        onFinish={handleFinish}
      />
    </div>
  );
};

export default App;
