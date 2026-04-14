const fs = require('fs');
const path = require('path');
const { runSimulation } = require('../engine/simulator');
const Simulation = require('../models/Simulation');

exports.runSim = async (req, res) => {
  try {
    const { plantType, days, ...rawInputs } = req.body;
    
    if (!plantType || !days) {
      return res.status(400).json({ error: 'Missing required parameters plantType and days' });
    }

    const Config = require('../models/Config');
    const configDoc = await Config.findOne({ isSingleton: true });
    const plantsConfig = configDoc ? configDoc.plants || {} : {};

    const results = runSimulation(plantType, rawInputs, parseInt(days, 10), plantsConfig);

    const simulation = new Simulation({
      plantType,
      inputs: { ...rawInputs, days: parseInt(days, 10) },
      results
    });

    await simulation.save();

    res.status(201).json(simulation);
  } catch (error) {
    console.error('Error in runSim:', error);
    res.status(500).json({ error: 'Failed to run simulation', details: error.message });
  }
};

exports.getSim = async (req, res) => {
  try {
    const simId = req.params.id;
    const simulation = await Simulation.findById(simId);
    if (!simulation) {
      return res.status(404).json({ error: 'Simulation not found' });
    }
    res.status(200).json(simulation);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve simulation' });
  }
};
