/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import { cspPlugin } from './infra/csp/csp';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  base: '/',
  // sockjs-client (used by the STOMP notification socket, src/services/notificationSocket.ts)
  // references the Node-style `global` at module scope; the browser has no such binding.
  define: { global: 'globalThis' },
  // The API origin goes into the CSP. CI passes VITE_API_BASE_URL in the environment; local builds read .env files.
  plugins: [react(), cspPlugin(process.env.VITE_API_BASE_URL ?? loadEnv('production', process.cwd(), 'VITE_').VITE_API_BASE_URL)],
  server: {
    watch: {
      usePolling: true,
      interval: 500,
    },
    proxy: {
      '/api': {
        target: 'https://api.dev2.workfloow.app',
        changeOrigin: true,
        secure: false,
      },
      '/ws-notifications': {
        target: 'https://api.dev2.workfloow.app',
        changeOrigin: true,
        ws: true,
        secure: false,
      },
    },
  },
  test: {
    projects: [{
      extends: true,
      plugins: [
      // The plugin will run tests for the stories defined in your Storybook config
      // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
      storybookTest({
        configDir: path.join(dirname, '.storybook')
      })],
      test: {
        name: 'storybook',
        browser: {
          enabled: true,
          headless: true,
          provider: 'playwright',
          instances: [{
            browser: 'chromium'
          }]
        },
        setupFiles: ['.storybook/vitest.setup.ts']
      }
    }, {
      extends: true,
      test: {
        name: 'unit',
        environment: 'node',
        include: ['src/**/*.test.ts', 'infra/**/*.test.ts'],
      }
    }]
  }
});