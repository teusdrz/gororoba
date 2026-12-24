import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'br.com.gororoba.app',
  appName: 'Gororoba',
  webDir: 'dist',
  backgroundColor: '#12b2ff',
  android: { allowMixedContent: false },
  ios: { contentInset: 'never', scrollEnabled: false },
  plugins: { SplashScreen: { launchAutoHide: false, backgroundColor: '#12b2ff', androidScaleType: 'CENTER_CROP', showSpinner: false } },
};
export default config;
