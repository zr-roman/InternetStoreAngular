import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config';

const baseURL = 'http://127.0.0.1:4318';

export default defineConfig(base, {
  testDir: './tests/production',
  outputDir: './test-results/production',
  reporter: [['list'], ['html', { outputFolder: 'production-smoke-report', open: 'never' }]],
  use: { baseURL },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node tools/serve-dist.mjs',
    url: baseURL,
    timeout: 30_000,
    reuseExistingServer: false,
  },
});
