import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPlantsConfig, updatePlantsConfig } from '../services/simulationApi';

const AdminConfig = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const [filters, setFilters] = useState([]);
  const [plants, setPlants] = useState({});
  
  const [activeTab, setActiveTab] = useState('plants'); // 'plants' or 'filters'
  const [selectedItem, setSelectedItem] = useState(null); // plantKey or filterIndex
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) loadConfig();
  }, [isAuthenticated]);

  const loadConfig = async () => {
    try {
      const data = await getPlantsConfig();
      setFilters(data.filters || []);
      setPlants(data.plants || {});
      if (Object.keys(data.plants || {}).length > 0) {
        setSelectedItem(Object.keys(data.plants)[0]);
      }
    } catch (err) {}
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin@123') {
      setIsAuthenticated(true);
      setMessage('');
    } else {
      setMessage('Invalid credentials');
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updatePlantsConfig({ filters, plants });
      setMessage('Configuration saved to Database!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Failed to save config.');
    }
    setLoading(false);
  };

  // --- FILTERS MANAGEMENT ---
  const addFilter = () => {
    const name = prompt('Enter new filter category (e.g. disease, soil):');
    if (name && name.trim()) {
      setFilters([...filters, { name: name.trim().toLowerCase(), options: [] }]);
      setSelectedItem(filters.length); // the new index
    }
  };

  const deleteFilter = (index) => {
    if (window.confirm('Delete this filter category globally?')) {
      const newFilters = filters.filter((_, i) => i !== index);
      setFilters(newFilters);
      setSelectedItem(null);
    }
  };

  const addFilterOption = (index) => {
    const opt = prompt('Enter new option (e.g. acidic, normal):');
    if (opt && opt.trim()) {
      const newFilters = [...filters];
      if (!newFilters[index].options.includes(opt.trim())) {
        newFilters[index].options.push(opt.trim().toLowerCase());
        setFilters(newFilters);
      }
    }
  };

  const removeFilterOption = (fIndex, opt) => {
    const newFilters = [...filters];
    newFilters[fIndex].options = newFilters[fIndex].options.filter(o => o !== opt);
    setFilters(newFilters);
  };

  // --- PLANTS MANAGEMENT ---
  const handleAddPlant = () => {
    const name = prompt('Enter new plant name:');
    if (name && !plants[name]) {
      setPlants({
        ...plants,
        [name.toLowerCase()]: {
          initialState: { growth: 0, health: 100, stress: 0 },
          rules: []
        }
      });
      setSelectedItem(name.toLowerCase());
    }
  };

  const handleDeletePlant = (plantKey) => {
    if (window.confirm(`Are you sure you want to delete ${plantKey}?`)) {
      const newPlants = { ...plants };
      delete newPlants[plantKey];
      setPlants(newPlants);
      setSelectedItem(Object.keys(newPlants)[0] || null);
    }
  };

  const updateInitialState = (field, value) => {
    setPlants(prev => ({
      ...prev,
      [selectedItem]: {
        ...prev[selectedItem],
        initialState: {
          ...prev[selectedItem].initialState,
          [field]: Number(value)
        }
      }
    }));
  };

  const addRule = () => {
    setPlants(prev => {
      const plant = prev[selectedItem];
      return {
        ...prev,
        [selectedItem]: {
          ...plant,
          rules: [...plant.rules, { conditions: {}, effect: { growth: 1, stress: 0 } }]
        }
      };
    });
  };

  const updateRuleCondition = (ruleIndex, filterName, value) => {
    setPlants(prev => {
      const plant = prev[selectedItem];
      const newRules = [...plant.rules];
      newRules[ruleIndex].conditions = {
        ...newRules[ruleIndex].conditions,
        [filterName]: value
      };
      return { ...prev, [selectedItem]: { ...plant, rules: newRules } };
    });
  };

  const addRuleCondition = (ruleIndex) => {
    if (filters.length === 0) return alert('Create global filters first!');
    // Open a prompt to pick which filter to add
    const activeFiltersStr = filters.map((f, i) => `${i}: ${f.name}`).join('\n');
    const choice = prompt(`Select a filter ID to add:\n${activeFiltersStr}`);
    if (choice !== null && filters[choice]) {
      const filter = filters[choice];
      const fallbackVal = filter.options.length > 0 ? filter.options[0] : '';
      updateRuleCondition(ruleIndex, filter.name, fallbackVal);
    }
  };

  const deleteRuleCondition = (ruleIndex, key) => {
    setPlants(prev => {
      const plant = prev[selectedItem];
      const newRules = [...plant.rules];
      const newConds = { ...newRules[ruleIndex].conditions };
      delete newConds[key];
      newRules[ruleIndex].conditions = newConds;
      return { ...prev, [selectedItem]: { ...plant, rules: newRules } };
    });
  };

  const updateRuleEffect = (ruleIndex, fieldName, value) => {
    setPlants(prev => {
      const plant = prev[selectedItem];
      const newRules = [...plant.rules];
      newRules[ruleIndex].effect = {
        ...newRules[ruleIndex].effect,
        [fieldName]: Number(value)
      };
      return { ...prev, [selectedItem]: { ...plant, rules: newRules } };
    });
  };

  const deleteRule = (index) => {
    setPlants(prev => {
      const plant = prev[selectedItem];
      return {
        ...prev,
        [selectedItem]: { ...plant, rules: plant.rules.filter((_, i) => i !== index) }
      };
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="app-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="glass-panel" style={{ width: '400px' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>DB Admin Access</h2>
          {message && <div style={{ color: '#ef4444', marginBottom: '1rem', textAlign: 'center' }}>{message}</div>}
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label>Username</label>
              <input type="text" value={username} onChange={e => setUsername(e.target.value)} style={{ width: '100%', padding: '0.5rem' }} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: '0.5rem' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', gap: "1rem" }}>
              <button type="button" className="btn-secondary" onClick={() => navigate('/')}>Back</button>
              <button type="submit" className="btn-primary">Login</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="header" style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <h1>Engine Configuration ⚙️</h1>
          <p>Database-Backed Interactive Config Editor</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn-secondary" onClick={() => navigate('/')}>Exit to App</button>
          <button className="btn-primary" onClick={handleSave} disabled={loading}>
            {loading ? 'Saving...' : 'Save All Changes to DB'}
          </button>
        </div>
      </header>

      {message && <div style={{ background: 'rgba(74, 222, 128, 0.2)', padding: '1rem', borderRadius: '8px', color: '#4ade80', marginBottom: '1rem' }}>{message}</div>}

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <button className={activeTab === 'plants' ? 'btn-primary' : 'btn-secondary'} onClick={() => { setActiveTab('plants'); setSelectedItem(Object.keys(plants)[0] || null); }}>
          🌱 Plant Configs
        </button>
        <button className={activeTab === 'filters' ? 'btn-primary' : 'btn-secondary'} onClick={() => { setActiveTab('filters'); setSelectedItem(0); }}>
          🎛️ Global Filters
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '2rem' }}>
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: "1rem" }}>
            <h3>{activeTab === 'plants' ? 'Plants' : 'Filters'}</h3>
            <button className="btn-primary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }} onClick={activeTab === 'plants' ? handleAddPlant : addFilter}>+ Add</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {activeTab === 'plants' && Object.keys(plants).map(plant => (
              <button key={plant} className={selectedItem === plant ? 'btn-primary' : 'btn-secondary'} style={{ textAlign: 'left', textTransform: 'capitalize' }} onClick={() => setSelectedItem(plant)}>
                {plant}
              </button>
            ))}
            {activeTab === 'filters' && filters.map((f, i) => (
              <button key={i} className={selectedItem === i ? 'btn-primary' : 'btn-secondary'} style={{ textAlign: 'left', textTransform: 'capitalize' }} onClick={() => setSelectedItem(i)}>
                {f.name}
              </button>
            ))}
          </div>
        </div>

        <div className="glass-panel">
          {activeTab === 'filters' && selectedItem !== null && filters[selectedItem] && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', gap: "1rem" }}>
                <h2 style={{ textTransform: 'capitalize' }}>Filter: {filters[selectedItem].name}</h2>
                <button className="btn-secondary" style={{ borderColor: '#ef4444', color: '#ef4444' }} onClick={() => deleteFilter(selectedItem)}>Delete Filter</button>
              </div>
              <h4>Options Definition</h4>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                These options will appear in dropdowns across the rule editor and main UI.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                {filters[selectedItem].options.map(opt => (
                  <span key={opt} style={{ background: 'rgba(255,255,255,0.1)', padding: '0.5rem 1rem', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {opt}
                    <button style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }} onClick={() => removeFilterOption(selectedItem, opt)}>x</button>
                  </span>
                ))}
              </div>
              <button className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => addFilterOption(selectedItem)}>+ Add Option</button>
            </div>
          )}

          {activeTab === 'plants' && selectedItem !== null && plants[selectedItem] && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', gap: "1rem" }}>
                <h2 style={{ textTransform: 'capitalize' }}>{selectedItem} Specs</h2>
                <button className="btn-secondary" style={{ borderColor: '#ef4444', color: '#ef4444' }} onClick={() => handleDeletePlant(selectedItem)}>Delete Plant</button>
              </div>

              <h4>Initial State</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                <div className="form-group"><label>Growth</label><input type="number" value={plants[selectedItem].initialState.growth} onChange={e => updateInitialState('growth', e.target.value)} /></div>
                <div className="form-group"><label>Health</label><input type="number" value={plants[selectedItem].initialState.health} onChange={e => updateInitialState('health', e.target.value)} /></div>
                <div className="form-group"><label>Stress</label><input type="number" value={plants[selectedItem].initialState.stress} onChange={e => updateInitialState('stress', e.target.value)} /></div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: "1rem" }}>
                <h4>Rules Mapping</h4>
                <button className="btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={addRule}>+ Add Rule</button>
              </div>

              {plants[selectedItem].rules.map((rule, idx) => (
                <div key={idx} style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', gap: "1rem" }}>
                    <h5 style={{ margin: 0, color: 'var(--color-primary)' }}>Rule #{idx + 1}</h5>
                    <button className="btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem', color: '#ef4444', borderColor: '#ef4444' }} onClick={() => deleteRule(idx)}>Delete Rule</button>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.9rem' }}>Conditions</strong>
                      <button className="btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => addRuleCondition(idx)}>+ Set Condition Filter</button>
                    </div>
                    {Object.keys(rule.conditions).map(condKey => {
                      const filterDef = filters.find(f => f.name === condKey);
                      return (
                        <div className="form-group" style={{ minWidth: '150px', flex: 1 }} key={condKey}>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <label style={{ textTransform: 'capitalize' }}>{condKey}</label>
                            <span style={{ cursor: 'pointer', color: '#ef4444', fontSize: '0.8rem' }} onClick={() => deleteRuleCondition(idx, condKey)}>x</span>
                          </div>
                          {filterDef ? (
                            <select value={rule.conditions[condKey]} onChange={e => updateRuleCondition(idx, condKey, e.target.value)}>
                              {filterDef.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                          ) : (
                            <input type="text" value={rule.conditions[condKey]} onChange={e => updateRuleCondition(idx, condKey, e.target.value)} />
                          )}
                        </div>
                      );
                    })}
                    {Object.keys(rule.conditions).length === 0 && <span style={{ color: 'gray', fontSize: '0.85rem' }}>No conditions (Matches everything)</span>}
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', borderTop: '1px dashed rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
                    <div style={{ width: '100%' }}><strong style={{ fontSize: '0.9rem' }}>Effect</strong></div>
                    <div className="form-group" style={{ minWidth: '150px', flex: 1 }}><label>Growth</label><input type="number" value={rule.effect.growth} onChange={e => updateRuleEffect(idx, 'growth', e.target.value)} /></div>
                    <div className="form-group" style={{ minWidth: '150px', flex: 1 }}><label>Stress</label><input type="number" value={rule.effect.stress} onChange={e => updateRuleEffect(idx, 'stress', e.target.value)} /></div>
                  </div>
                </div>
              ))}
              {plants[selectedItem].rules.length === 0 && <p style={{ color: 'var(--color-text-muted)' }}>No rules defined yet.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminConfig;
