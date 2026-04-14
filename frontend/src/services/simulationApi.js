import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export const runSimulation = async (payload) => {
  const response = await axios.post(`${API_BASE}/simulate`, payload);
  return response.data;
};

export const getSimulation = async (id) => {
  const response = await axios.get(`${API_BASE}/simulate/${id}`);
  return response.data;
};

export const getPlantsConfig = async () => {
  const response = await axios.get(`${API_BASE}/config`);
  return response.data;
};

export const updatePlantsConfig = async (config) => {
  const response = await axios.put(`${API_BASE}/config`, config);
  return response.data;
};
