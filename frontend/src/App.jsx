import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import InputPanel from './components/InputPanel';
import PlantVisual from './components/PlantVisual';
import SimulationChart from './components/SimulationChart';
import StatusTimeline from './components/StatusTimeline';
import ResultsSummary from './components/ResultsSummary';
import AdminConfig from './pages/AdminConfig';
import { runSimulation } from './services/simulationApi';
import './index.css';

const SimulationEngine = () => {
  const [inputs, setInputs] = useState({
    plantType: 'tomato',
    water: 'medium',
    sunlight: 'medium',
    days: 10
  });

  const [simulationData, setSimulationData] = useState([]);
  const [currentDayIndex, setCurrentDayIndex] = useState(-1);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    let timer;
    if (isRunning && simulationData.length > 0 && currentDayIndex < simulationData.length - 1) {
      timer = setTimeout(() => {
        setCurrentDayIndex(prev => prev + 1);
      }, 500);
    } else if (currentDayIndex === simulationData.length - 1) {
      setIsRunning(false);
    }
    return () => clearTimeout(timer);
  }, [isRunning, simulationData, currentDayIndex]);

  const handleRun = async () => {
    try {
      setError('');
      setSimulationData([]);
      setCurrentDayIndex(-1);
      setIsRunning(true);
      
      const res = await runSimulation(inputs);
      setSimulationData(res.results);
      setCurrentDayIndex(0); // Start animation
    } catch (err) {
      console.error(err);
      setError('Failed to run simulation. Is the backend running?');
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    setSimulationData([]);
    setCurrentDayIndex(-1);
    setIsRunning(false);
    setError('');
  };

  const handleScrub = (e) => {
    setIsRunning(false);
    setCurrentDayIndex(parseInt(e.target.value, 10));
  };

  const currentHistory = simulationData.slice(0, currentDayIndex + 1);
  const currentState = currentDayIndex >= 0 ? simulationData[currentDayIndex] : null;

  return (
    <div className="app-container">
      <header className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>FieldSense 🌱</h1>
          <p>Advanced Plant Growth Simulation Engine</p>
        </div>
        <button 
          onClick={() => navigate('/config')}
          title="Engine Config"
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            width: '45px',
            height: '45px',
            borderRadius: '50%',
            fontSize: '1.5rem',
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: 'white',
            cursor: 'pointer',
            flex: '0 0 auto',
            minWidth: '45px',
            padding: 0
          }}
        >
          ⚙️
        </button>
      </header>

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.2)', padding: '1rem', borderRadius: '8px', border: '1px solid #ef4444', color: '#fca5a5', textAlign: 'center' }}>
          {error}
        </div>
      )}

      <main className="content-grid">
        <aside className="sidebar">
          <InputPanel 
            inputs={inputs} 
            setInputs={setInputs} 
            onRun={handleRun} 
            onReset={handleReset}
            isRunning={isRunning} 
          />
        </aside>

        <section className="viz-container">
          <PlantVisual 
            currentState={currentState} 
            day={currentState ? currentState.day : 0} 
          />

          {simulationData.length > 0 && currentDayIndex >= 0 && (
            <div className="glass-panel" style={{ padding: '1rem', marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <label style={{ fontWeight: 'bold' }}>Day {currentDayIndex + 1}</label>
              <input 
                type="range" 
                min="0" 
                max={simulationData.length - 1} 
                value={currentDayIndex} 
                onChange={handleScrub}
                style={{ flex: 1, accentColor: 'var(--color-primary)' }}
              />
              <button 
                className="btn-secondary" 
                onClick={() => { setIsRunning(false); setCurrentDayIndex(simulationData.length - 1); }}
                disabled={currentDayIndex === simulationData.length - 1}
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
              >
                Skip to End ⏭️
              </button>
            </div>
          )}
          
          {(currentHistory.length > 0) && (
            <div className="glass-panel">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <SimulationChart data={currentHistory} />
                </div>
              </div>
            </div>
          )}

          {(currentHistory.length > 0) && (
            <StatusTimeline history={currentHistory} />
          )}

          {!isRunning && simulationData.length > 0 && currentDayIndex === simulationData.length - 1 && (
            <ResultsSummary results={simulationData} />
          )}
        </section>
      </main>
    </div>
  );
};

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<SimulationEngine />} />
      <Route path="/config" element={<AdminConfig />} />
    </Routes>
  );
};

export default App;
