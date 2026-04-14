import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const SimulationChart = ({ data }) => {
  if (!data || data.length === 0) return null;

  return (
    <div className="glass-panel">
      <h3>Growth & Health Trend</h3>
      <div className="chart-wrapper" style={{ height: '300px', marginTop: '1rem' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="day" stroke="#8ca392" />
            <YAxis stroke="#8ca392" />
            <Tooltip 
              contentStyle={{ backgroundColor: 'rgba(22, 38, 25, 0.9)', border: '1px solid #559566', borderRadius: '8px' }}
              itemStyle={{ color: '#fff' }}
            />
            <Legend />
            <Line type="monotone" dataKey="growth" stroke="#4ade80" strokeWidth={3} dot={false} activeDot={{ r: 8 }} />
            <Line type="monotone" dataKey="health" stroke="#3b82f6" strokeWidth={3} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SimulationChart;
