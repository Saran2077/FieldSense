import React, { useState, useEffect } from 'react';
import { getPlantsConfig, updatePlantsConfig } from '../services/simulationApi';

const ConfigPanel = ({ onClose, onSaved }) => {
  const [configText, setConfigText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const data = await getPlantsConfig();
        setConfigText(JSON.stringify(data, null, 2));
        setLoading(false);
      } catch (err) {
        setError('Failed to load configuration.');
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const handleSave = async () => {
    try {
      setError('');
      setSuccess('');
      const parsedConfig = JSON.parse(configText);
      await updatePlantsConfig(parsedConfig);
      setSuccess('Configuration saved successfully!');
      if (onSaved) onSaved();
    } catch (err) {
      setError('Invalid JSON or failed to save.');
    }
  };

  if (loading) return <div className="glass-panel">Loading config...</div>;

  return (
    <div className="glass-panel" style={{ marginTop: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3>Plant Configuration Editor</h3>
        <button className="btn-secondary" onClick={onClose} style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}>Close</button>
      </div>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
        Edit the raw rules engine data below. Any plants added here will automatically become selectable!
      </p>

      {error && <div style={{ color: '#ef4444', marginBottom: '1rem' }}>{error}</div>}
      {success && <div style={{ color: '#4ade80', marginBottom: '1rem' }}>{success}</div>}

      <textarea 
        style={{
          width: '100%',
          height: '400px',
          backgroundColor: 'rgba(0,0,0,0.3)',
          color: '#e2e8f0',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '8px',
          padding: '1rem',
          fontFamily: 'monospace',
          fontSize: '0.9rem',
          resize: 'vertical'
        }}
        value={configText}
        onChange={(e) => setConfigText(e.target.value)}
      />

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
        <button className="btn-primary" onClick={handleSave}>Save Config</button>
      </div>
    </div>
  );
};

export default ConfigPanel;
