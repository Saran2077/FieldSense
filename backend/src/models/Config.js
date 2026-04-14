const mongoose = require('mongoose');

const ConfigSchema = new mongoose.Schema({
  isSingleton: { type: Boolean, default: true, unique: true },
  filters: [
    {
      name: String,
      options: [String]
    }
  ],
  plants: { type: mongoose.Schema.Types.Mixed, default: {} }
});

module.exports = mongoose.model('Config', ConfigSchema);
