import { defineConfig } from '@playwright/test';
import base from './playwright.config';

export default defineConfig(base, {
  testDir: './tests/accessibility',
  outputDir: './test-results/accessibility',
  reporter: [['list'], ['html', { outputFolder: 'accessibility-report', open: 'never' }]],
});
