import React, { useState, useEffect } from 'react';
import { getPlantsConfig } from '../services/simulationApi';

const InputPanel = ({ inputs, setInputs, onRun, onReset, isRunning }) => {
  const [plantOptions, setPlantOptions] = useState([]);
  const [conditionOptions, setConditionOptions] = useState({});

  useEffect(() => {
    const fetchPlants = async () => {
      try {
        const configDoc = await getPlantsConfig();
        const plants = Object.keys(configDoc.plants || {});
        setPlantOptions(plants);
        
        const newConditions = {};
        const inputsUpdates = {};
        
        (configDoc.filters || []).forEach(filter => {
          newConditions[filter.name] = filter.options;
          if (filter.options.length > 0 && !inputs[filter.name]) {
            inputsUpdates[filter.name] = filter.options[0];
          }
        });

        setConditionOptions(newConditions);

        if (plants.length > 0 && !plants.includes(inputs.plantType)) {
          inputsUpdates.plantType = plants[0];
        }
        
        if (Object.keys(inputsUpdates).length > 0) {
          setInputs(prev => ({ ...prev, ...inputsUpdates }));
        }
      } catch (err) {
        console.error("Failed to fetch plants config", err);
      }
    };
    fetchPlants();
  }, [setInputs]);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="glass-panel input-panel">
      <h2>Simulation Controls</h2>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        Configure the environment for your plant.
      </p>

      <div className="form-group">
        <label htmlFor="plantType">Plant Type</label>
        <select name="plantType" id="plantType" value={inputs.plantType} onChange={handleChange} disabled={isRunning || plantOptions.length === 0}>
          {plantOptions.map((plantId) => (
            <option key={plantId} value={plantId}>
              {plantId.charAt(0).toUpperCase() + plantId.slice(1)}
            </option>
          ))}
          {plantOptions.length === 0 && <option value="tomato">Loading...</option>}
        </select>
      </div>

      {Object.keys(conditionOptions).map(condKey => (
        <div className="form-group" key={condKey}>
          <label htmlFor={condKey} style={{ textTransform: 'capitalize' }}>{condKey}</label>
          <select 
            name={condKey} 
            id={condKey} 
            value={inputs[condKey] || ''} 
            onChange={handleChange} 
            disabled={isRunning || conditionOptions[condKey].length === 0}
          >
            {conditionOptions[condKey].map(opt => (
              <option key={opt} value={opt}>
                {opt.charAt(0).toUpperCase() + String(opt).slice(1)}
              </option>
            ))}
          </select>
        </div>
      ))}

      <div className="form-group">
        <label htmlFor="days">Simulation Days: <span style={{ color: "var(--color-primary)" }}>{inputs.days}</span></label>
        <input 
          type="range" 
          name="days" 
          id="days" 
          min="1" 
          max="30" 
          value={inputs.days} 
          onChange={handleChange}
          disabled={isRunning}
        />
        <div className="range-label">
          <span>1 Day</span>
          <span>30 Days</span>
        </div>
      </div>

      <div className="btn-group">
        <button className="btn-secondary" onClick={onReset} disabled={isRunning}>Reset</button>
        <button className="btn-primary" onClick={onRun} disabled={isRunning}>
          {isRunning ? 'Running...' : 'Run Engine'}
        </button>
      </div>
    </div>
  );
};

export default InputPanel;
