import api from './api';

/**
 * Fetches all properties from the backend API.
 * @returns {Promise<Array>}
 */
export async function fetchProperties() {
  const response = await api.get('/properties');
  const properties = response?.data?.data?.properties;

  if (!Array.isArray(properties)) {
    throw new Error('Invalid response received from the properties service.');
  }

  return properties;
}
