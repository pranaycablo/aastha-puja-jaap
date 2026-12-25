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
    backgroundColor: '#FFFDF9'
  }
};

export default config;
