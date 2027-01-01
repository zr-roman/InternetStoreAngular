import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import ts from 'typescript-eslint';
import angular from 'angular-eslint';
import sonarjs from 'eslint-plugin-sonarjs';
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
  prettier,
);
