import { defineConfig } from 'vite';
import { configDefaults } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.js$/,
    exclude: [],
  },
  server: {
    proxy: {
      '/api': 'http://localhost:41071',
    },
  },
  test: {
    exclude: [...configDefaults.exclude, 'src/tests/*.spec.ts'],
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
