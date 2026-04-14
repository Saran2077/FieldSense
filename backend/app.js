require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const simulationRoutes = require('./src/routes/simulationRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Load routes
app.use('/api', simulationRoutes);

mongoose.connect(process.env.MONGO_URI)
.then(() => {
  console.log('MongoDB connected successfully');
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
})
.catch(err => console.error('MongoDB connection error:', err));
