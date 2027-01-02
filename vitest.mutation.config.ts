import '@angular/compiler';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    include: [
      'src/app/core/services/*.service.spec.ts',
      'src/app/core/services/page-title.strategy.spec.ts',
    ],
    setupFiles: ['./mutation.setup.ts'],
  },
});
