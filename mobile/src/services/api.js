import axios from 'axios';
import { API_URL, REQUEST_TIMEOUT_MS } from '../constants/config';

const api = axios.create({
  baseURL: API_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
