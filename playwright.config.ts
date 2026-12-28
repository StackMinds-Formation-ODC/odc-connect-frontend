import { defineConfig, devices } from '@playwright/test';
import { FRONT_URL } from './e2e/support/env';

/** Tests de bout en bout : `npm run e2e` (Docker et Google Chrome requis). */
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  // Une seule base partagée : les fichiers s'exécutent l'un après l'autre.
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  globalSetup: './e2e/support/global-setup.ts',
  use: {
    baseURL: FRONT_URL,
    locale: 'fr-FR',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }],
  webServer: {
    command: 'npx ng serve --port 14200',
    url: FRONT_URL,
    timeout: 180_000,
    reuseExistingServer: false,
  },
});
