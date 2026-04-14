const fs = require('fs');
const path = require('path');
const Config = require('../models/Config');
const plantsFallbackConfigPath = path.join(__dirname, '../config/plants.json');

exports.getConfig = async (req, res) => {
  try {
    let config = await Config.findOne({ isSingleton: true });
    
    // Seed initial DB setup
    if (!config) {
      let initialPlants = {};
      try {
        initialPlants = JSON.parse(fs.readFileSync(plantsFallbackConfigPath, 'utf8'));
      } catch (e) {}

      config = new Config({
        isSingleton: true,
        filters: [
          { name: 'water', options: ['low', 'medium', 'high'] },
          { name: 'sunlight', options: ['low', 'medium', 'high'] }
        ],
        plants: initialPlants
      });
      await config.save();
    }

    res.status(200).json(config);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch config from db' });
  }
};

exports.updateConfig = async (req, res) => {
  try {
    const { filters, plants } = req.body;
    let config = await Config.findOne({ isSingleton: true });
    if (!config) {
        config = new Config({ isSingleton: true });
    }
    config.filters = filters || [];
    config.plants = plants || {};
    // required to tell mongoose a Mixed type updated
    config.markModified('plants');
    await config.save();

    res.status(200).json({ message: 'Config updated successfully in database' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save config to db' });
  }
};
