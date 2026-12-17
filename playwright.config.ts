import { defineConfig } from '@playwright/test';

const origin = 'http://127.0.0.1:3190';
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 3,
  retries: 0,
  use: {
    baseURL: origin,
    trace: 'retain-on-failure',
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    },
  },
  webServer: {
    command: 'node scripts/serve-test.mjs',
    url: origin,
    reuseExistingServer: false,
    env: {
      PORT: '3190',
      HOSTNAME: '127.0.0.1',
      NOVA_POSHTA_API_KEY: '',
      MARKETPLACE_API_BASE_URL: '',
    },
  },
});
