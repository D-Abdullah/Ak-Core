// Tests run against the compiled output, so they exercise exactly what ships. They share one test database,
// therefore one file at a time.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['{apps,libs}/**/dist/**/*.test.js'],
    exclude: ['**/node_modules/**'],
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
