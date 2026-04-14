/**
 * Matches input conditions against plant rules to determine the effect.
 *
 * @param {string} plantType - Type of the plant (e.g., 'tomato')
 * @param {object} inputs - { water: 'low'|'medium'|'high', sunlight: 'low'|'medium'|'high' }
 * @param {object} plantsConfig - Parsed plants.json object
 * @returns {object} { growth: number, stress: number }
 */
function getDailyEffect(plantType, inputs, plantsConfig) {
  const typeKey = plantType.toLowerCase();
  const defEffect = { growth: 0, stress: 1 };
  
  if (!plantsConfig[typeKey]) {
    return defEffect;
  }
  
  const rules = plantsConfig[typeKey].rules;
  
  for (const rule of rules) {
    let match = true;
    for (const key of Object.keys(rule.conditions)) {
      if (!inputs[key] || String(rule.conditions[key]).toLowerCase() !== String(inputs[key]).toLowerCase()) {
        match = false;
        break;
      }
    }
    if (match) {
      return rule.effect;
    }
  }
  
  return defEffect;
}

module.exports = {
  getDailyEffect
};
