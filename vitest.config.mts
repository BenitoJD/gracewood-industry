import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['tests/unit/**/*.test.ts', 'tests/int/**/*.int.spec.ts'],
    // Integration tests share one Postgres database and clean up TST-QA rows in afterAll;
    // running test files sequentially prevents cross-file cleanup races.
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 60000,
  },
})
