const { getDailyEffect } = require('./ruleEngine');

function getHealth(stress) {
  return Math.max(0, 100 - stress * 5);
}

function getStatus(health) {
  if (health >= 80) return 'Optimal';
  if (health >= 50) return 'Stressed';
  if (health >= 20) return 'Critical';
  if (health > 0) return 'Dying';
  return 'Root Rot';
}

/**
 * Runs the simulation for `days` time steps.
 */
function runSimulation(plantType, inputs, days, plantsConfig) {
  const typeKey = plantType.toLowerCase();
  if (!plantsConfig[typeKey]) {
    throw new Error(`Unknown plant type: ${plantType}`);
  }
  
  let currentState = { ...plantsConfig[typeKey].initialState };
  let optimalStreak = 0;
  
  const results = [];
  
  for (let day = 1; day <= days; day++) {
    const effect = getDailyEffect(plantType, inputs, plantsConfig);
    
    let growthDelta = effect.growth;
    let stressDelta = effect.stress;
    
    // Calculate new raw attributes
    currentState.stress = Math.max(0, currentState.stress + stressDelta);
    currentState.health = getHealth(currentState.stress);
    
    const status = getStatus(currentState.health);
    
    // Status effect on streak
    let streakBonus = 0;
    if (status === 'Optimal') {
      optimalStreak += 1;
      if (optimalStreak >= 3) {
        streakBonus = 1;
      }
    } else {
      optimalStreak = 0;
    }
    
    // Root rot causes immediate growth halt
    if (status === 'Root Rot') {
      growthDelta = 0;
      streakBonus = 0;
    }
    
    currentState.growth = Math.max(0, currentState.growth + growthDelta + streakBonus);
    
    results.push({
      day,
      growth: currentState.growth,
      health: currentState.health,
      stress: currentState.stress,
      status,
      streakBonus
    });
  }
  
  return results;
}

module.exports = {
  runSimulation
};
