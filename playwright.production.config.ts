import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4318';

export default defineConfig({
  testDir: './tests/production',
  forbidOnly: !!process.env['CI'],
  outputDir: './test-results/production',
  reporter: [['list'], ['html', { outputFolder: 'production-smoke-report', open: 'never' }]],
  use: {
    baseURL,
    locale: 'ru-RU',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node tools/serve-dist.mjs',
    url: baseURL,
    timeout: 30_000,
    reuseExistingServer: false,
  },
});
