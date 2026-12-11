import Constants from 'expo-constants';

const BACKEND_PORT = 3000;

function getHost(): string {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
    (Constants as any).manifest?.debuggerHost;

  if (hostUri) return String(hostUri).split(':')[0];
  return 'localhost';
}

// Optional manual override: set EXPO_PUBLIC_API_URL=http://x.x.x.x:3000 when starting Expo
export const API_BASE: string =
  process.env.EXPO_PUBLIC_API_URL || `http://${getHost()}:${BACKEND_PORT}`;