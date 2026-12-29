/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  base: '/',
  // sockjs-client (used by the STOMP notification socket, src/services/notificationSocket.ts)
  // references the Node-style `global` at module scope; the browser has no such binding.
  define: { global: 'globalThis' },
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Split big libraries into their own files so browsers can cache them between releases
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined;
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'vendor-react';
          if (/node_modules\/@mui\/icons-material\//.test(id)) return 'vendor-mui-icons';
          if (/node_modules\/(@mui|@emotion)\//.test(id)) return 'vendor-mui';
          if (/node_modules\/@tanstack\//.test(id)) return 'vendor-query';
          return undefined;
        },
      },
    },
  },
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
          provider: playwright(),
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