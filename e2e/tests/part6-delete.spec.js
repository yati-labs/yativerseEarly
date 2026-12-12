// Part 6 of the manual script, website only: delete account with the 14-day wait, restore, and delete now.
// The app (iPhone) half of Part 6 stays manual.
import { test, expect } from '@playwright/test';
import { dummyEmail, needs, env } from '../helpers/env.js';
import { buy, quietPage, signIn } from '../helpers/site.js';
import { createVerifiedUser, firebaseUserExists } from '../helpers/firebase.js';
import { userRow, patchUser, findWorkspace, runFunction } from '../helpers/azure.js';
import { subscriptionsFor, eventually } from '../helpers/stripe.js';

test.describe.configure({ mode: 'serial' });

const T1 = dummyEmail('t1d');
const T5 = dummyEmail('t5');

async function openDeleteDialog(page) {
  await page.goto('/dashboard/settings');
  await page.getByRole('button', { name: 'Delete account', exact: true }).click();
  const dlg = page.getByRole('dialog', { name: 'Delete your account' });
  await expect(dlg).toBeVisible();
  return dlg;
}

const in14 = () => new Date(Date.now() + 14 * 86_400_000).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

test.describe('Part 6: delete account (website)', () => {
  test.beforeAll(() => needs('STRIPE_TEST_SECRET_KEY', 'E2E_ORDER_TOKEN', 'FIREBASE_SERVICE_ACCOUNT_JSON', 'AZURE_STORAGE_CONNECTION_STRING'));
  test.beforeEach(async ({ page }) => { await quietPage(page, test.info().title.match(/6\.(9|10)/) ? T5 : T1); });

  test('setup: T1 buys a Thread with Starter and signs up', async ({ page }) => {
    await buy(page, T1, { device: 'thread-one', plan: 'Starter' });
    await createVerifiedUser(T1);
  });

  test('6.1 + 6.2 The delete dialog explains the 14-day wait and needs the word DELETE', async ({ page }) => {
    await signIn(page, T1);
    const dlg = await openDeleteDialog(page);
    await expect(dlg).toContainText('will be deleted on');
    await dlg.locator('#delete-confirm').fill('delete please');
    await expect(dlg.getByRole('button', { name: 'Delete in 14 days' })).toBeDisabled();
    await expect(dlg.getByRole('button', { name: 'Delete now' })).toBeDisabled();
  });

  test('6.3 + 6.8 "Delete in 14 days": the date 14 days out, and the plan is stopped in Stripe', async ({ page }) => {
    await signIn(page, T1);
    const dlg = await openDeleteDialog(page);
    await dlg.locator('#delete-confirm').fill('DELETE');
    await dlg.getByRole('button', { name: 'Delete in 14 days' }).click();
    const done = page.getByRole('dialog', { name: 'Your account is scheduled for deletion' });
    await expect(done).toBeVisible({ timeout: 60_000 });
    await expect(done).toContainText(in14());
    await expect(done).toHaveCount(0, { timeout: 20_000 }); // signed out after a few seconds
    const live = await eventually(async () => {
      const subs = await subscriptionsFor(T1);
      return subs.every((s) => s.status === 'canceled' || s.cancel_at_period_end || s.cancel_at) ? subs : null;
    }, { what: 'subscription stopped in Stripe' });
    expect(live.length).toBeGreaterThan(0);
  });

  test('6.4 Signing in shows the restore screen with the date', async ({ page }) => {
    await signIn(page, T1);
    const gate = page.getByRole('dialog', { name: 'Your account is scheduled for deletion' });
    await expect(gate).toContainText(in14());
    await expect(gate.getByRole('button', { name: 'Restore my account' })).toBeVisible();
  });

  test('6.6 Restore returns to the dashboard on the free plan', async ({ page }) => {
    await signIn(page, T1);
    await page.getByRole('button', { name: 'Restore my account' }).click();
    await expect(page.getByRole('dialog', { name: 'Your account is scheduled for deletion' })).toHaveCount(0, { timeout: 30_000 });
    const row = await userRow(T1);
    expect(row.deletionStatus || '').toBe('');
  });

  test('6.7 Deletion and restore emails', () => test.skip(true, 'Manual: check the inbox for the dummy address.'));

  test('6.9 + 6.10 "Delete now" (T5): account, sign-in and data are gone', async ({ page }) => {
    await createVerifiedUser(T5);
    await signIn(page, T5);
    expect(await userRow(T5), 'the account row exists before').toBeTruthy();
    const dlg = await openDeleteDialog(page);
    await dlg.locator('#delete-confirm').fill('DELETE');
    await dlg.getByRole('button', { name: 'Delete now' }).click();
    await expect(page.getByRole('dialog', { name: 'Your account has been deleted' })).toBeVisible({ timeout: 90_000 });
    expect(await firebaseUserExists(T5), 'sign-in account removed').toBe(false);
    expect(await userRow(T5), 'Users row removed').toBeNull();
    // Signing in again is refused (the sign-in account no longer exists).
    await page.goto('/login');
    await page.locator('#email').fill(T5);
    await page.locator('#password').fill(env.password);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page).not.toHaveURL(/\/dashboard/, { timeout: 10_000 });
  });

  test('6.11 After the 14 days, the daily job deletes T1 for good', async ({ page }) => {
    needs('AZURE_FUNCTIONS_MASTER_KEY');
    await signIn(page, T1);
    const dlg = await openDeleteDialog(page);
    await dlg.locator('#delete-confirm').fill('DELETE');
    await dlg.getByRole('button', { name: 'Delete in 14 days' }).click();
    await expect(page.getByRole('dialog', { name: 'Your account is scheduled for deletion' })).toBeVisible({ timeout: 60_000 });
    const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    await patchUser(T1, { deleteAfter: yesterday }); // "fast-forward 14 days"
    await runFunction('accountDeletions');
    await eventually(async () => (await userRow(T1)) === null, { what: 'Users row deleted', timeout: 120_000 });
    expect(await firebaseUserExists(T1)).toBe(false);
    expect(await findWorkspace(T1), 'workspace removed').toBeNull();
  });
});
