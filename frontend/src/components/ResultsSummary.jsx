import React from 'react';

const ResultsSummary = ({ results }) => {
  if (!results || results.length === 0) return null;

  const peakGrowth = Math.max(...results.map(r => r.growth));
  const lowestHealth = Math.min(...results.map(r => r.health));
  const finalStatus = results[results.length - 1].status;
  const daysSurvived = results.filter(r => r.health > 0).length;

  return (
    <div className="glass-panel" style={{ marginTop: '2rem' }}>
      <h3>Simulation Complete</h3>
      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-val">{peakGrowth}</div>
          <div className="summary-label">Peak Growth</div>
        </div>
        <div className="summary-card">
          <div className="summary-val">{lowestHealth}%</div>
          <div className="summary-label">Lowest Health</div>
        </div>
        <div className="summary-card">
          <div className="summary-val">{daysSurvived}</div>
          <div className="summary-label">Days Survived</div>
        </div>
      </div>
      <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>
          Final Status: <span className={`badge badge-${finalStatus.replace(' ', '-')}`}>{finalStatus}</span>
        </p>
      </div>
    </div>
  );
};

export default ResultsSummary;
