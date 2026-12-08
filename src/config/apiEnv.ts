import { Platform } from 'react-native';

/**
 * Switch the API host by changing ACTIVE_API_HOST below.
 * - 'localhost' → iOS simulator / Metro on this PC
 * - 'emulator'  → Android emulator loopback (10.0.2.2)
 * - 'pc'        → this PC's LAN IP (phones on the same Wi-Fi)
 *
 * Android `localhost` is rewritten to 10.0.2.2 automatically.
 */
export const API_HOSTS = {
  localhost: {
    host: 'localhost',
    port: 5000,
    baseUrl: 'http://localhost:5000/api',
  },
  emulator: {
    host: '10.0.2.2',
    port: 5000,
    baseUrl: 'http://10.0.2.2:5000/api',
  },
  pc: {
    host: '192.168.18.90',
    port: 5000,
    baseUrl: 'http://192.168.18.90:5000/api',
  },
} as const;

/** Change this value to 'localhost', 'emulator', or 'pc' */
export const ACTIVE_API_HOST: keyof typeof API_HOSTS = 'pc';

export const getApiBaseUrl = (): string => {
  if (!__DEV__) {
    return 'https://api.coretech-enterprise.com/api/v1';
  }
  const configured = API_HOSTS[ACTIVE_API_HOST];
  if (Platform.OS === 'android' && configured.host === 'localhost') {
    return 'http://10.0.2.2:5000/api';
  }
  return configured.baseUrl;
};
