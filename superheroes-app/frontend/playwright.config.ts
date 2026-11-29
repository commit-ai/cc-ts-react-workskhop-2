import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './src/tests',
  testMatch: '*.spec.ts',
  reporter: [['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:41072',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: [
    {
      command: 'npm run dev',
      cwd: '../backend',
      env: { PORT: '41071' },
      url: 'http://localhost:41071/api/superheroes',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npm start -- --strictPort',
      url: 'http://localhost:41072',
      reuseExistingServer: !process.env.CI,
    },
  ],
});
