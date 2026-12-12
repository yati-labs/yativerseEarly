// Settings and safety checks shared by every test.
import { test } from '@playwright/test';

export const env = {
  baseURL: process.env.E2E_BASE_URL || 'https://yativerse.ai',
  apiBase: process.env.E2E_API_BASE || 'https://yati-api-7421.azurewebsites.net',
  // Dummy addresses are <local>+e2e-<run>-<tag>@<domain>. Use a mailbox you can read (Gmail ignores the +part).
  emailLocal: process.env.E2E_EMAIL_LOCAL || 'minikanva',
  emailDomain: process.env.E2E_EMAIL_DOMAIN || 'gmail.com',
  password: process.env.E2E_PASSWORD || 'E2e-test-Passw0rd!',
  stripeKey: process.env.STRIPE_TEST_SECRET_KEY || '',
  storage: process.env.AZURE_STORAGE_CONNECTION_STRING || '',
  functionsKey: process.env.AZURE_FUNCTIONS_MASTER_KEY || '',
  functionApp: process.env.AZURE_FUNCTION_APP_URL || 'https://yati-api-7421.azurewebsites.net',
  firebaseSa: process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '',
  orderToken: process.env.E2E_ORDER_TOKEN || '',
};

// Never run the buying tests against live Stripe: a live key here means the settings are wrong.
if (env.stripeKey && !env.stripeKey.startsWith('sk_test_') && !env.stripeKey.startsWith('rk_test_')) {
  throw new Error('STRIPE_TEST_SECRET_KEY must be a TEST key (sk_test_ or rk_test_). Refusing to run.');
}

const RUN = process.env.E2E_RUN_ID || new Date().toISOString().replace(/\D/g, '').slice(2, 12);
export const runId = RUN;

/** A fresh dummy email for this run, e.g. minikanva+e2e-2512110930-t1@gmail.com */
export function dummyEmail(tag) {
  return `${env.emailLocal}+e2e-${RUN}-${tag}@${env.emailDomain}`.toLowerCase();
}

/** Skip a test (with the reason in the report) when a setting it needs is missing. */
export function needs(...names) {
  const missing = names.filter((n) => !process.env[n]);
  test.skip(missing.length > 0, `Missing setting(s): ${missing.join(', ')}. See e2e/README.md.`);
}

export const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

// Prices to check against (yati-api orderPricing.js, 10 Dec 2026). Keep in step with the Prices sheet of the manual script.
export const PRICES = {
  device: { 'thread-one': 119, 'thread-max': 149 },
  deviceAlone: { 'thread-one': 149, 'thread-max': 179 },
  starterAfter: 19,
  plus: { monthly: 29, sixMonths: 114 },
  pro: { monthly: 49, sixMonths: 174 },
  sparkBusiness: 249,
};
