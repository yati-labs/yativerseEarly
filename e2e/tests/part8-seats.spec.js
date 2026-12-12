// Part 8 of the manual script: a Spark Business member deletes their account; the owner's paid seats are not changed.
// The member is added to the owner's workspace directly in the Workspaces table (there is no invite screen yet).
// The "seat is free" email itself is checked by hand in the owner's inbox.
import { test, expect } from '@playwright/test';
import { PRICES, dummyEmail, needs } from '../helpers/env.js';
import { buy, quietPage, signIn } from '../helpers/site.js';
import { createVerifiedUser } from '../helpers/firebase.js';
import { workspaceFor, findWorkspace, patchWorkspace, patchUser, userRow } from '../helpers/azure.js';
import { activeSubscription, eventually } from '../helpers/stripe.js';

test.describe.configure({ mode: 'serial' });

const OWNER = dummyEmail('t8owner');
const MEMBER = dummyEmail('t8member');
// Spark users are billed as one monthly line priced for all users ($249 x users).
const monthly = (sub) => sub.items.data.reduce((n, it) => n + (it.price.unit_amount * (it.quantity || 1)) / 100, 0);

test.describe('Part 8: Spark Business seat freed', () => {
  test.beforeAll(() => needs('STRIPE_TEST_SECRET_KEY', 'E2E_ORDER_TOKEN', 'FIREBASE_SERVICE_ACCOUNT_JSON', 'AZURE_STORAGE_CONNECTION_STRING'));

  test('8.1 Owner buys Spark Business for 2 users; the member is on the workspace', async ({ page }) => {
    await quietPage(page, OWNER);
    const { due } = await buy(page, OWNER, { device: null, spark: true, sparkUsers: 2 });
    expect(due).toBe(PRICES.sparkBusiness * 2);
    const ws = await workspaceFor(OWNER);
    const members = JSON.parse(ws.memberEmailsJson || '[]');
    await patchWorkspace(ws.rowKey, { memberEmailsJson: JSON.stringify([...new Set([OWNER, ...members, MEMBER])]) });
    expect(monthly(await activeSubscription(OWNER))).toBe(PRICES.sparkBusiness * 2);
    await createVerifiedUser(MEMBER);
  });

  test('8.2 + 8.4 The member deletes now: removed from the workspace, still two paid seats', async ({ page }) => {
    await quietPage(page, MEMBER);
    await signIn(page, MEMBER);
    // Join the owner's workspace the way an invite does: the member's account points at it.
    await patchUser(MEMBER, { workspaceId: (await findWorkspace(OWNER)).rowKey });
    await page.goto('/dashboard/settings');
    await page.getByRole('button', { name: 'Delete account', exact: true }).click();
    const dlg = page.getByRole('dialog', { name: 'Delete your account' });
    await dlg.locator('#delete-confirm').fill('DELETE');
    await dlg.getByRole('button', { name: 'Delete now' }).click();
    await expect(page.getByRole('dialog', { name: 'Your account has been deleted' })).toBeVisible({ timeout: 90_000 });
    await eventually(async () => (await userRow(MEMBER)) === null, { what: 'member account deleted' });
    const ws = await findWorkspace(OWNER);
    expect(JSON.parse(ws.memberEmailsJson || '[]')).not.toContain(MEMBER);
    expect(monthly(await activeSubscription(OWNER)), 'billing is not changed automatically').toBe(PRICES.sparkBusiness * 2);
  });

  test('8.3 Owner gets one "A seat is free" email', () => test.skip(true, 'Manual: check the owner inbox (the +t8owner address).'));
  test('8.5 No email when the workspace Spark plan is not active', () => test.skip(true, 'Manual.'));
});
