// Part 2 of the manual script: the Starter plan (T1), plus cancel-then-upgrade on a second Starter account (T1b).
import { test, expect } from '@playwright/test';
import { PRICES, dummyEmail, needs, usd } from '../helpers/env.js';
import { buy, quietPage, signIn, openPlanPage, planCard, planName, confirmAndRead } from '../helpers/site.js';
import { activeSubscription, schedulePhases, paidInvoices, months } from '../helpers/stripe.js';
import { createVerifiedUser } from '../helpers/firebase.js';

test.describe.configure({ mode: 'serial' });

const T1 = dummyEmail('t1');
const T1B = dummyEmail('t1b');
const DEVICE = 'thread-max';

test.describe('Part 2: Starter plan', () => {
  test.beforeAll(() => needs('STRIPE_TEST_SECRET_KEY', 'E2E_ORDER_TOKEN', 'FIREBASE_SERVICE_ACCOUNT_JSON'));
  test.beforeEach(async ({ page }) => { await quietPage(page, test.info().title.includes('2.8') || test.info().title.includes('2.9') ? T1B : T1); });

  test('2.1 Order a Thread with Starter: charged the device price only', async ({ page }) => {
    const { due, firstCharge, orderId } = await buy(page, T1, { device: DEVICE, plan: 'Starter' });
    expect(due).toBe(PRICES.device[DEVICE]);
    expect(firstCharge).toBe(PRICES.device[DEVICE]);
    expect(orderId).toBeTruthy();
    const inv = await paidInvoices(T1);
    expect(inv.length, 'one paid invoice at purchase').toBe(1);
    expect(inv[0].subtotal).toBe(PRICES.device[DEVICE]);
    await createVerifiedUser(T1);
  });

  test('2.2 Plan page shows Starter and the six-month end date', async ({ page }) => {
    await signIn(page, T1);
    await openPlanPage(page);
    await expect(planName(page)).toContainText('Starter');
    await expect(page.getByText(/Six-month enrollment ends/)).toBeVisible();
    await expect(planCard(page, 'Starter plan')).toContainText(`Free for the six months that come with your order, then ${usd(PRICES.starterAfter)}/mo (one-time offer)`);
  });

  test('2.3 "Sign up for another six months" is not offered for Starter', async ({ page }) => {
    await signIn(page, T1);
    await openPlanPage(page);
    await expect(page.getByRole('button', { name: 'Sign up for another six months' })).toHaveCount(0);
  });

  test('2.4 Stripe: $0 for six months, then $19 a month', async () => {
    const sub = await activeSubscription(T1);
    const { schedule, phases } = await schedulePhases(sub);
    expect(schedule, 'a subscription schedule is attached').toBeTruthy();
    expect(schedule.end_behavior).toBe('release');
    expect(phases[0].monthly).toBe(0);
    expect(months(phases[0].start, phases[0].end)).toBe(6);
    expect(phases[1].monthly).toBe(PRICES.starterAfter);
    expect(sub.cancel_at, 'no cancel date on the subscription').toBeNull();
  });

  test('2.5 Stripe simulation through month 8', () => test.skip(true, 'Manual: Stripe\'s "Run simulation" exists only in the Dashboard. 2.4 checks the same schedule from the API.'));

  test('2.6 Cancel Starter: yellow banner with the end date, plan stays until then, nothing charged', async ({ page }) => {
    await signIn(page, T1);
    await openPlanPage(page);
    await page.getByRole('button', { name: 'Cancel Starter plan' }).click();
    const dlg = page.getByRole('dialog', { name: 'Cancel your free Starter plan' });
    await expect(dlg).toContainText('Nothing is charged, now or later');
    await expect(dlg).toContainText(usd(PRICES.starterAfter));
    await confirmAndRead(page);
    await expect(page.getByText(/Your free Starter plan ends/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Keep my plan' }).first()).toBeVisible();
    await expect(planName(page)).toContainText('Starter');
    expect((await paidInvoices(T1)).length, 'no new charge').toBe(1);
  });

  test('2.7 Keep my plan removes the cancellation', async ({ page }) => {
    await signIn(page, T1);
    await openPlanPage(page);
    await page.getByRole('button', { name: 'Keep my plan' }).first().click();
    await expect(page.getByRole('dialog', { name: 'Plan updated' })).toBeVisible({ timeout: 60_000 });
    await page.getByRole('button', { name: 'OK' }).click();
    await expect(page.getByText(/Your free Starter plan ends/)).toHaveCount(0);
    const sub = await activeSubscription(T1);
    expect(sub.cancel_at_period_end).toBe(false);
  });

  test('2.8 Cancel, then upgrade instead: the cancellation is removed and the plan becomes Plus', async ({ page }) => {
    await buy(page, T1B, { device: DEVICE, plan: 'Starter' });
    await createVerifiedUser(T1B);
    await signIn(page, T1B);
    await openPlanPage(page);
    await page.getByRole('button', { name: 'Cancel Starter plan' }).click();
    await confirmAndRead(page);
    await expect(page.getByText(/Your free Starter plan ends/)).toBeVisible();
    await planCard(page, 'Plus plan').getByRole('button', { name: /month to month/ }).click();
    await expect(page.getByRole('dialog').filter({ hasText: 'This also removes your scheduled cancellation' })).toBeVisible();
    const result = await confirmAndRead(page);
    expect(result).toContain('Done');
    await page.reload();
    await expect(planName(page)).toContainText('Plus');
    await expect(page.getByRole('button', { name: 'Keep my plan' })).toHaveCount(0);
  });

  test('2.9 On month-to-month Plus, Starter can be switched to', async ({ page }) => {
    await signIn(page, T1B);
    await openPlanPage(page);
    await expect(planCard(page, 'Starter plan').getByRole('button', { name: /^Switch/ })).toBeVisible();
  });

  test('2.10 No second free Starter period after the plan has ended', () => test.skip(true, 'Manual: needs a Starter plan that has actually ended (one billing month after cancelling).'));
});
