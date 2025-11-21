import React, { useEffect, useMemo, useState } from 'react';

const DEFAULT_NAMES = ['레드', '블루', '옐로', '핑크'];

const parseRanks = (input, participantCount) => {
  const parsed = input
    .split(',')
    .map((value) => parseInt(value.trim(), 10))
    .filter((value) => Number.isFinite(value) && value > 0)
    .slice(0, participantCount);

  const unique = [...new Set(parsed)].sort((a, b) => a - b);
  return unique.map((rank) => Math.min(rank, participantCount));
};

const UserPanel = ({ onStart, onReset, isRunning, finishOrder, winners }) => {
  const [participantCount, setParticipantCount] = useState(4);
  const [names, setNames] = useState(DEFAULT_NAMES);
  const [rankInput, setRankInput] = useState('1,2');

  useEffect(() => {
    setNames((prev) => {
      const updated = [...prev];
      if (participantCount > prev.length) {
        for (let i = prev.length; i < participantCount; i += 1) {
          updated.push(`플레이어 ${i + 1}`);
        }
      } else if (participantCount < prev.length) {
        updated.length = participantCount;
      }
      return updated;
    });
  }, [participantCount]);

  const winningRanks = useMemo(
    () => parseRanks(rankInput, participantCount),
    [rankInput, participantCount]
  );

  const handleNameChange = (index, value) => {
    setNames((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };

  const handleStart = () => {
    if (participantCount < 1) return;

    const players = names.map((name, index) => ({
      id: index,
      name: name?.trim() || `플레이어 ${index + 1}`
    }));

    const appliedRanks = winningRanks.length > 0
      ? winningRanks
      : [1];

    onStart({ players, winningRanks: appliedRanks });
  };

  return (
    <aside className="user-panel">
      <header>
        <p className="eyebrow">핀볼 래플 실험실</p>
        <h1>참여자 & 당첨 설정</h1>
      </header>

      <section className="panel-section">
        <div className="field-row">
          <label htmlFor="player-count">참여자 수</label>
          <input
            id="player-count"
            type="number"
            min="1"
            max="12"
            value={participantCount}
            onChange={(e) => setParticipantCount(Math.max(1, Math.min(12, Number(e.target.value))))}
            disabled={isRunning}
          />
        </div>
        <p className="hint">참여자 수만큼 핀볼이 생성됩니다.</p>
      </section>

      <section className="panel-section">
        <h3>이름 입력</h3>
        <div className="name-grid">
          {names.map((name, index) => (
            <label key={index} className="name-field">
              <span>#{index + 1}</span>
              <input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(index, e.target.value)}
                disabled={isRunning}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="panel-section">
        <h3>당첨 등수</h3>
        <p className="hint">예: 1, 3, 5 (1등, 3등, 5등 도착자가 당첨)</p>
        <input
          type="text"
          value={rankInput}
          onChange={(e) => setRankInput(e.target.value)}
          disabled={isRunning}
        />
        <p className="hint">현재 적용: {winningRanks.join(', ')}등</p>
      </section>

      <section className="panel-section actions">
        <button type="button" className="primary" onClick={handleStart} disabled={isRunning}>
          게임 시작
        </button>
        <button type="button" className="ghost" onClick={onReset}>
          초기화
        </button>
      </section>

      <section className="panel-section results">
        <h3>실시간 결과</h3>
        <ol className="finish-list">
          {finishOrder.length === 0 && <li className="empty">도착한 공이 없습니다.</li>}
          {finishOrder.map((entry) => (
            <li key={entry.name}>
              <span className="badge">{entry.rank}등</span>
              <span>{entry.name}</span>
            </li>
          ))}
        </ol>

        <div className="winners">
          <h4>당첨자</h4>
          {winners.length === 0 && <p className="empty">아직 당첨자가 없습니다.</p>}
          {winners.map((winner) => (
            <p key={winner.name} className="winner-row">
              <span className="badge success">{winner.rank}등</span>
              <strong>{winner.name}</strong>
            </p>
          ))}
        </div>
      </section>
    </aside>
  );
};

export default UserPanel;
