import React from 'react';

const PlantVisual = ({ currentState, day }) => {
  const getEmoji = (growth, health) => {
    if (health <= 0) return '🥀'; // Dying / Dead
    if (growth < 5) return '🌱'; // Seed
    if (growth < 15) return '🪴'; // Sprout
    if (growth < 30) return '🌿'; // Growing
    return '🌳'; // Mature
  };

  if (!currentState) {
    return (
      <div className="glass-panel plant-visual">
        <h3 style={{ color: 'var(--color-text-muted)' }}>Ready to plant</h3>
        <div className="emoji-stage" style={{ filter: 'grayscale(1)', opacity: 0.5 }}>🌱</div>
      </div>
    );
  }

  const { growth, health, status } = currentState;
  const emoji = getEmoji(growth, health);
  
  const statusBadgeClass = `badge badge-${status.replace(' ', '-')}`;

  return (
    <div className="glass-panel plant-visual">
      <h3>Day {day}</h3>
      <div className="emoji-stage">{emoji}</div>
      <div className="stats-row">
        <div className="stat-puck">Growth: {growth}</div>
        <div className="stat-puck">Health: {health}%</div>
      </div>
      <div style={{ marginTop: '1rem' }}>
        <span className={statusBadgeClass}>{status}</span>
      </div>
    </div>
  );
};

export default PlantVisual;
