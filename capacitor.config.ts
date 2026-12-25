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
    backgroundColor: '#FAF7F2'
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'disable',
      style: 'LIGHT'
    }
  }
};

export default config;
