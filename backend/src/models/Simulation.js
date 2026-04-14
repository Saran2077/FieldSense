const mongoose = require('mongoose');

const DailyStateSchema = new mongoose.Schema({
  day: { type: Number, required: true },
  growth: { type: Number, required: true },
  health: { type: Number, required: true },
  stress: { type: Number, required: true },
  status: { type: String, required: true },
  streakBonus: { type: Number, required: true },
});

const SimulationSchema = new mongoose.Schema({
  plantType: { type: String, required: true },
  inputs: { type: mongoose.Schema.Types.Mixed, required: true },
  results: [DailyStateSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Simulation', SimulationSchema);
