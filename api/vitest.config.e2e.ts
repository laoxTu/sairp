import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: '../',
    include: ['./src/**/*.e2e-spec.ts'],
    exclude: ['./src/**/web'],
  },
});
