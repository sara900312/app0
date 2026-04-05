import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.nutriscan.foodanalyzer',
  appName: 'Nutri Scan',
  webDir: 'dist',

  // Server configuration for local development and production
  server: {
    // Allow cleartext (http) for development, but only on localhost
    // In production APK, this will serve the bundled web assets
    cleartext: true,
    // Don't set a URL here - it will use the bundled web assets in production
    // Uncomment only for development with live reload:
    // url: 'http://192.168.1.100:5173',
  },

  // Platform-specific configuration
  ios: {
    contentInset: 'automatic',
  },
  android: {
    contentInset: 'never',
  },

  // Plugins configuration
  plugins: {
    // Network information plugin
    Network: {},
    // App plugin for lifecycle events
    App: {},
  },
};

export default config;
