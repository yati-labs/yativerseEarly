// Part 4 of the manual script: reminders before a six-month enrollment ends.
// Does Admin's part automatically: moves commitmentEndsAt in the Workspaces table and runs the commitmentReminders job.
// The emails themselves cannot be read here; the job records each one it sends in commitmentRemindersSent.
import { test, expect } from '@playwright/test';
import { PRICES, dummyEmail, needs } from '../helpers/env.js';
import { buy, quietPage, signIn, openPlanPage, confirmAndRead } from '../helpers/site.js';
import { createVerifiedUser } from '../helpers/firebase.js';
import { workspaceFor, findWorkspace, patchWorkspace, runFunction, isoInDays } from '../helpers/azure.js';

test.describe.configure({ mode: 'serial' });

const T1 = dummyEmail('t1r');
const T2 = dummyEmail('t2r');
let ws1; // the Starter account's Workspaces row
let originalEnd;

const sentNow = async (email) => String((await findWorkspace(email)).commitmentRemindersSent || '');
/**
 * What the job has recorded as sent. When a different value is expected, waits for it and runs the job once more
 * halfway (Azure runs one copy of a timer job at a time, so a run started right after another can be skipped).
 */
async function sent(email, want) {
  if (want === undefined) return sentNow(email);
  const end = Date.now() + 90_000;
  let rerun = Date.now() + 40_000;
  let v = await sentNow(email);
  while (v !== want && Date.now() < end) {
    await new Promise((r) => setTimeout(r, 5_000));
    if (rerun && Date.now() > rerun) { rerun = 0; await runFunction('commitmentReminders'); }
    v = await sentNow(email);
  }
  return v;
}
const bar = (page) => page.locator('div[role="status"]').filter({ hasText: /plan ends (in \d+ days|tomorrow)/ });

async function moveEnd(rowKey, days, { clear = true } = {}) {
  await patchWorkspace(rowKey, { commitmentEndsAt: isoInDays(days), ...(clear ? { commitmentRemindersSent: '', commitmentReminderSentAt: '' } : {}) });
  await runFunction('commitmentReminders');
}

test.describe('Part 4: upgrade reminders', () => {
  test.beforeAll(() => needs('STRIPE_TEST_SECRET_KEY', 'E2E_ORDER_TOKEN', 'FIREBASE_SERVICE_ACCOUNT_JSON', 'AZURE_STORAGE_CONNECTION_STRING', 'AZURE_FUNCTIONS_MASTER_KEY'));
  test.beforeEach(async ({ page }) => { await quietPage(page, test.info().title.startsWith('4.9') ? T2 : T1); });

  test('setup: a Starter account (T1) and a Plus account (T2)', async ({ page }) => {
    await buy(page, T1, { device: 'thread-one', plan: 'Starter' });
    await createVerifiedUser(T1);
    ws1 = await workspaceFor(T1);
    originalEnd = ws1.commitmentEndsAt;
    expect(originalEnd, 'the purchase set an enrollment end date').toBeTruthy();
    await buy(page, T2, { device: 'thread-one', plan: 'Plus', enroll: true });
    await createVerifiedUser(T2);
    await workspaceFor(T2);
  });

  test('4.1 + 4.6 Ends in 25 days: dashboard bar and one 30-day email', async ({ page }) => {
    await moveEnd(ws1.rowKey, 25);
    expect(await sent(T1, '30'), 'the 30-day email was sent').toBe('30');
    await signIn(page, T1);
    await expect(bar(page)).toContainText(/Your free Starter plan ends in 2[45] days, on .+\. After that it is \$19 a month on your card unless you upgrade or cancel\./);
    await expect(bar(page).getByRole('link', { name: 'Choose a plan' })).toBeVisible();
  });

  test('4.2 "Choose a plan" opens the Plan page', async ({ page }) => {
    await signIn(page, T1);
    await bar(page).getByRole('link', { name: 'Choose a plan' }).click();
    await expect(page).toHaveURL(/\/dashboard\/plan/);
  });

  test('4.3 The X hides the bar, and it stays hidden after a refresh', async ({ page }) => {
    await signIn(page, T1);
    await bar(page).getByRole('button', { name: 'Dismiss' }).click();
    await expect(bar(page)).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('main')).toBeVisible();
    await expect(bar(page)).toHaveCount(0);
  });

  test('4.4 + 4.5 The same bar in the iPhone app', () => test.skip(true, 'Manual: iPhone app.'));

  test('4.12 Running the job again sends nothing new', async () => {
    const at = (await findWorkspace(T1)).commitmentReminderSentAt;
    await runFunction('commitmentReminders');
    const row = await findWorkspace(T1);
    expect(String(row.commitmentRemindersSent)).toBe('30');
    expect(row.commitmentReminderSentAt).toBe(at);
  });

  test('4.7 Six days away: the bar comes back and the 7-day email is sent', async ({ page }) => {
    await moveEnd(ws1.rowKey, 6, { clear: false });
    expect(await sent(T1, '30,7')).toBe('30,7');
    await signIn(page, T1);
    await expect(bar(page)).toContainText(/ends in [56] days/);
  });

  test('4.8 One day away: "ends tomorrow" and the 1-day email', async ({ page }) => {
    await moveEnd(ws1.rowKey, 1, { clear: false });
    expect(await sent(T1, '30,7,1')).toBe('30,7,1');
    await signIn(page, T1);
    await expect(bar(page)).toContainText('ends tomorrow');
  });

  test('4.9 Plus wording: "Your six-month plan ends ... continues month to month at $29 a month"', async ({ page }) => {
    const ws2 = await findWorkspace(T2);
    const end2 = ws2.commitmentEndsAt;
    await moveEnd(ws2.rowKey, 25);
    expect(await sent(T2, '30')).toBe('30');
    await signIn(page, T2);
    await expect(bar(page)).toContainText(new RegExp(`Your six-month plan ends in 2[45] days, on .+\\. It then continues month to month at \\$${PRICES.plus.monthly} a month\\.`));
    await patchWorkspace(ws2.rowKey, { commitmentEndsAt: end2, commitmentRemindersSent: '', commitmentReminderSentAt: '' }); // put it back
  });

  test('4.10 Ninety days away: no bar and no email', async ({ page }) => {
    await moveEnd(ws1.rowKey, 90);
    expect(await sent(T1)).toBe('');
    await signIn(page, T1);
    await expect(page.getByRole('main')).toBeVisible();
    await page.waitForTimeout(3_000);
    await expect(bar(page)).toHaveCount(0);
  });

  test('4.11 Only one bar at a time when usage is over 80%', () => test.skip(true, 'Manual: needs real usage over 80%.'));

  test('4.13 A plan that is being cancelled gets no reminder', async ({ page }) => {
    await signIn(page, T1);
    await openPlanPage(page);
    await page.getByRole('button', { name: 'Cancel Starter plan' }).click();
    await confirmAndRead(page);
    await moveEnd(ws1.rowKey, 25);
    expect(await sent(T1)).toBe('');
  });

  test('4.14 Clean-up: the real end date is put back', async () => {
    await patchWorkspace(ws1.rowKey, { commitmentEndsAt: originalEnd, commitmentRemindersSent: '', commitmentReminderSentAt: '' });
    expect((await findWorkspace(T1)).commitmentEndsAt).toBe(originalEnd);
  });
});
