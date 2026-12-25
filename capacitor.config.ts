import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.aasthapujajaap.app',
  appName: 'आस्था : पूजा जाप',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#FFF5E4'
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'disable',
      style: 'DARK'
    }
  }
};

export default config;
