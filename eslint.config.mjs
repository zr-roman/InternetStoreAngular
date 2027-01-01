import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import ts from 'typescript-eslint';
import angular from 'angular-eslint';
import sonarjs from 'eslint-plugin-sonarjs';
import playwright from 'eslint-plugin-playwright';
import vitest from '@vitest/eslint-plugin';
import prettier from 'eslint-config-prettier/flat';

export default defineConfig(
  {
    files: ['src/**/*.ts', 'tests/**/*.ts', '*.ts'],
    extends: [js.configs.recommended, ts.configs.recommended, sonarjs.configs.recommended],
  },
  {
    files: ['src/**/*.ts'],
    extends: [angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
  },
  {
    files: ['src/**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
  },
  {
    files: ['*.{js,mjs,cjs}'],
    extends: [js.configs.recommended, sonarjs.configs.recommended],
  },
  {
    files: ['tests/e2e/**/*.ts', 'tests/accessibility/**/*.ts', 'tests/production/**/*.ts'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      'playwright/expect-expect': 'error',
      'playwright/missing-playwright-await': ['error', { includePageLocatorMethods: true }],
      'playwright/no-skipped-test': 'error',
      'playwright/no-page-pause': 'error',
      'playwright/no-wait-for-timeout': 'error',
    },
  },
  {
    files: ['tests/accessibility/**/*.ts'],
    rules: {
      // This helper runs axe-core and asserts that no violations were found.
      'playwright/expect-expect': ['error', { assertFunctionNames: ['checkAccessibility'] }],
    },
  },
  {
    files: ['src/**/*.spec.ts'],
    extends: [vitest.configs.recommended],
    languageOptions: { globals: vitest.environments.env.globals },
    rules: { 'vitest/no-disabled-tests': 'error' },
  },
  prettier,
);
