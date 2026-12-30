import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.metrolife.city',
  appName: 'Metro Life City',
  webDir: 'dist',
  android: {
    allowMixedContent: false
  }
};

export default config;
