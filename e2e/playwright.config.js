// End-to-end tests with dummy users against the real site (Stripe TEST mode only).
// Run:  cd e2e && npm ci && npx playwright install --with-deps chromium && npx playwright test
// Settings come from environment variables; see e2e/README.md.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // Every spec buys with the Stripe test card and waits on webhooks, so steps are slow and run one after another.
  timeout: 4 * 60_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0, // a retry would buy again with a new dummy user; read the failure instead
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }], ['json', { outputFile: 'test-results/results.json' }]],
  outputDir: 'test-results',
  use: {
    baseURL: process.env.E2E_BASE_URL || 'https://yativerse.ai',
    screenshot: 'only-on-failure', // the screenshot of the failing screen is attached to the report
    video: process.env.E2E_VIDEO === 'off' ? 'off' : 'retain-on-failure',
    trace: 'retain-on-failure',
    viewport: { width: 1366, height: 900 },
    actionTimeout: 20_000,
    navigationTimeout: 45_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 }, ...(process.env.E2E_CHANNEL ? { channel: process.env.E2E_CHANNEL } : {}) } }],
});
