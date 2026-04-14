import React, { useEffect, useRef } from 'react';

const StatusTimeline = ({ history }) => {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  if (!history || history.length === 0) return null;

  return (
    <div className="glass-panel">
      <h3>Daily Log</h3>
      <div className="timeline" style={{ marginTop: '1rem' }}>
        {history.map((dayState) => (
          <div key={dayState.day} className="timeline-item">
            <div className="timeline-day">Day {dayState.day}</div>
            <div className="timeline-details">
              <span>G: {dayState.growth} | H: {dayState.health}</span>
              {dayState.streakBonus > 0 && <span title="Streak Bonus">🔥 +1</span>}
              <span className={`badge badge-${dayState.status.replace(' ', '-')}`}>
                {dayState.status}
              </span>
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
};

export default StatusTimeline;
