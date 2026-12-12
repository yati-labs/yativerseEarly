// Part 3 of the manual script: Plus and Pro, upgrades and downgrades.
// T2 pays six months up front; T4 pays month to month.
import { test, expect } from '@playwright/test';
import { PRICES, dummyEmail, needs, usd } from '../helpers/env.js';
import { buy, quietPage, signIn, openPlanPage, planCard, planName, confirmAndRead } from '../helpers/site.js';
import { subscriptionsFor, schedulePhases, activeSubscription, paidInvoices, eventually } from '../helpers/stripe.js';
import { createVerifiedUser } from '../helpers/firebase.js';

test.describe.configure({ mode: 'serial' });

const T2 = dummyEmail('t2');
const T4 = dummyEmail('t4');
const DEVICE = 'thread-one';

test.describe('Part 3: Plus and Pro', () => {
  test.beforeAll(() => needs('STRIPE_TEST_SECRET_KEY', 'E2E_ORDER_TOKEN', 'FIREBASE_SERVICE_ACCOUNT_JSON'));
  test.beforeEach(async ({ page }) => { await quietPage(page, /3\.[5-7]/.test(test.info().title) ? T4 : T2); });

  test('3.1 Device + Plus six months up front: device + $114 today, $0 a month during the six months', async ({ page }) => {
    const expected = PRICES.device[DEVICE] + PRICES.plus.sixMonths;
    const { due, firstCharge } = await buy(page, T2, { device: DEVICE, plan: 'Plus', enroll: true });
    expect(due).toBe(expected);
    expect(firstCharge).toBe(expected);
    const inv = await eventually(async () => { const l = await paidInvoices(T2); return l.length ? l : null; }, { what: 'first invoice' });
    expect(inv[0].subtotal).toBe(expected);
    const { phases } = await schedulePhases(await activeSubscription(T2));
    expect(phases[0].monthly, 'prepaid months bill $0').toBe(0);
    await createVerifiedUser(T2);
    await signIn(page, T2);
    await openPlanPage(page);
    await expect(planName(page)).toContainText('Plus');
    await expect(page.getByText(/Six-month enrollment ends/)).toBeVisible();
  });

  test('3.2 Upgrade Plus to Pro (six months): charged less than $174 after the unused Plus credit', async ({ page }) => {
    await signIn(page, T2);
    await openPlanPage(page);
    const before = (await paidInvoices(T2)).length;
    await planCard(page, 'Pro plan').getByRole('button', { name: `Upgrade · six months, ${usd(PRICES.pro.sixMonths)} up front` }).click();
    await expect(page.getByRole('dialog', { name: 'Switch your Thread plan to Pro plan' })).toContainText(usd(PRICES.pro.sixMonths));
    expect(await confirmAndRead(page)).toContain('Done');
    const inv = await eventually(async () => { const l = await paidInvoices(T2); return l.length > before ? l : null; }, { what: 'upgrade invoice' });
    const charged = inv[inv.length - 1].subtotal;
    expect(charged, `upgrade charged ${usd(charged)}`).toBeGreaterThan(0);
    expect(charged, `upgrade charged ${usd(charged)}`).toBeLessThan(PRICES.pro.sixMonths);
    await page.reload();
    await expect(planName(page)).toContainText('Pro');
  });

  test('3.3 Inside the six months, Pro cannot move down to Starter or Plus', async ({ page }) => {
    await signIn(page, T2);
    await openPlanPage(page);
    for (const name of ['Starter plan', 'Plus plan']) {
      const card = planCard(page, name);
      await expect(card.getByRole('button', { name: /^(Switch|Upgrade)/ })).toHaveCount(0);
      await expect(card).toContainText(/You can move down to this smaller plan once your six-month enrollment ends on .+\. Until then your current plan stays\./);
    }
  });

  test('3.4 Stripe: one subscription, no stray charge', async () => {
    const subs = (await subscriptionsFor(T2)).filter((s) => ['active', 'trialing', 'past_due'].includes(s.status));
    expect(subs.length, 'exactly one live subscription').toBe(1);
    expect((await paidInvoices(T2)).length, 'purchase + upgrade only').toBe(2);
  });

  test('3.5 Month-to-month Plus: device + $29 today', async ({ page }) => {
    const expected = PRICES.device[DEVICE] + PRICES.plus.monthly;
    const { due, firstCharge } = await buy(page, T4, { device: DEVICE, plan: 'Plus', enroll: false });
    expect(due).toBe(expected);
    expect(firstCharge).toBe(expected);
    const inv = await eventually(async () => { const l = await paidInvoices(T4); return l.length ? l : null; }, { what: 'first invoice' });
    expect(inv[0].subtotal).toBe(expected);
    await createVerifiedUser(T4);
  });

  test('3.6 Month to month: upgrade Plus to Pro pays only for the rest of this month', async ({ page }) => {
    await signIn(page, T4);
    await openPlanPage(page);
    await planCard(page, 'Pro plan').getByRole('button', { name: `Upgrade · month to month, ${usd(PRICES.pro.monthly)}/mo` }).click();
    expect(await confirmAndRead(page)).toContain('Done');
    const inv = await eventually(async () => { const l = await paidInvoices(T4); return l.length > 1 ? l : null; }, { what: 'proration invoice' });
    const charged = inv[inv.length - 1].subtotal;
    expect(charged).toBeGreaterThan(0);
    expect(charged, 'at most the price difference for one month').toBeLessThanOrEqual(PRICES.pro.monthly - PRICES.plus.monthly);
    await page.reload();
    await expect(planName(page)).toContainText('Pro');
  });

  test('3.7 Month to month: switching Pro back to Plus is allowed from the next billing date', async ({ page }) => {
    await signIn(page, T4);
    await openPlanPage(page);
    const before = (await paidInvoices(T4)).length;
    await planCard(page, 'Plus plan').getByRole('button', { name: `Switch · month to month, ${usd(PRICES.plus.monthly)}/mo` }).click();
    await expect(page.getByRole('dialog').filter({ hasText: 'Nothing is charged today' })).toBeVisible();
    expect(await confirmAndRead(page)).toContain('Done');
    await page.reload();
    await expect(page.getByText(/A plan change is scheduled/)).toContainText('Plus plan');
    expect((await paidInvoices(T4)).length, 'nothing charged today').toBe(before);
  });

  test('3.8 Cancel a prepaid plan: keeps working to the end of the six months, nothing more charged', async ({ page }) => {
    await signIn(page, T2);
    await openPlanPage(page);
    const before = (await paidInvoices(T2)).length;
    await page.getByRole('button', { name: 'Cancel Thread plan' }).click();
    expect(await confirmAndRead(page)).toContain('Done');
    await expect(page.getByRole('button', { name: 'Keep my plan' }).first()).toBeVisible();
    await expect(planName(page)).toContainText('Pro');
    expect((await paidInvoices(T2)).length, 'no charge for cancelling').toBe(before);
  });
});
