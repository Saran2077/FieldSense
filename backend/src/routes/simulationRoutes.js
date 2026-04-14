const express = require('express');
const router = express.Router();
const simulationController = require('../controllers/simulationController');

const configController = require('../controllers/configController');

router.post('/simulate', simulationController.runSim);
router.get('/simulate/:id', simulationController.getSim);

router.get('/config', configController.getConfig);
router.put('/config', configController.updateConfig);

module.exports = router;
