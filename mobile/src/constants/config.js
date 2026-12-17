import { Platform } from 'react-native';

const DEFAULT_API_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:5000/api'
    : 'http://localhost:5000/api';

export const API_URL = process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL;
export const REQUEST_TIMEOUT_MS = 10000;
