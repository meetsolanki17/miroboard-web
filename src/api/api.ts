import axios from 'axios';

// Edit this to point to your backend. For Android emulator use 10.0.2.2
const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

export default api;
