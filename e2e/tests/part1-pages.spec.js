// Part 1 of the manual script: website pages and wording. No purchase; 1.8 and 1.9 check the Waitlist table.
import { test, expect } from '@playwright/test';
import { PRICES, dummyEmail, needs, usd } from '../helpers/env.js';
import { buildCart, quietPage } from '../helpers/site.js';
import { waitlistRow } from '../helpers/azure.js';

test.describe('Part 1: website pages and wording', () => {
  test.beforeEach(async ({ page }) => { await quietPage(page); });

  test('1.1 Order page lists Starter, Plus and Pro at the right prices, no early-bird offer', async ({ page }) => {
    await page.goto('/order');
    const plans = page.getByRole('radiogroup', { name: 'Thread plan' });
    await expect(plans.getByRole('radio', { name: /^Starter/ })).toContainText('$0');
    await expect(plans.getByRole('radio', { name: /^Starter/ })).toContainText(`Then ${usd(PRICES.starterAfter)}/month`);
    // Six months up front (the default)
    await expect(plans.getByRole('radio', { name: /^Plus/ })).toContainText(usd(PRICES.plus.sixMonths));
    await expect(plans.getByRole('radio', { name: /^Pro/ })).toContainText(usd(PRICES.pro.sixMonths));
    // Month to month
    await page.getByRole('button', { name: 'Monthly', exact: true }).click();
    await expect(plans.getByRole('radio', { name: /^Plus/ })).toContainText(`${usd(PRICES.plus.monthly)}/mo`);
    await expect(plans.getByRole('radio', { name: /^Pro/ })).toContainText(`${usd(PRICES.pro.monthly)}/mo`);
    await expect(page.locator('body')).not.toContainText(/early bird|first 100|first-100/i);
  });

  for (const device of ['thread-one', 'thread-max']) {
    test(`1.2 Checkout summary for ${device} + Starter charges the device only`, async ({ page }) => {
      const due = await buildCart(page, { device, plan: 'Starter' });
      expect(due).toBe(PRICES.device[device]);
      await page.getByRole('button', { name: /Review order/ }).first().click();
      await expect(page).toHaveURL(/\/checkout/);
      const consent = page.getByText(/I agree to pay/);
      await expect(consent).toContainText(usd(PRICES.device[device]));
      await expect(consent).toContainText(`free for six months`);
      await expect(consent).toContainText(`${usd(PRICES.starterAfter)} a month on my card until I cancel or upgrade`);
    });

    test(`1.3 Checkout for ${device} + Plus six months is device + ${usd(PRICES.plus.sixMonths)}`, async ({ page }) => {
      const expected = PRICES.device[device] + PRICES.plus.sixMonths;
      const due = await buildCart(page, { device, plan: 'Plus', enroll: true });
      expect(due).toBe(expected);
      await page.getByRole('button', { name: /Review order/ }).first().click();
      await expect(page.getByText('First charge before tax*').locator('xpath=..')).toContainText(usd(expected));
      await expect(page.getByText(/I agree to pay/)).toContainText(`continues month to month at ${usd(PRICES.plus.monthly)}`);
    });
  }

  test('1.4 Terms: subscriptions section with the Starter terms', async ({ page }) => {
    await page.goto('/terms');
    const body = page.locator('#root');
    await expect(body).toContainText(/Subscriptions, introductory offers and renewals/i);
    await expect(body).toContainText(/free Starter (enrollment|plan) is one-time/i);
    await expect(body).toContainText(`${usd(PRICES.starterAfter)}/month`);
    await expect(body).toContainText(/reminders 30, 7 and 1 days before/i);
  });

  test('1.5 Returns: refunds for a faulty device only; Starter matches Terms', async ({ page }) => {
    await page.goto('/returns');
    const body = page.locator('#root');
    await expect(body).toContainText(/faulty|defect/i);
    await expect(body).toContainText(usd(PRICES.starterAfter));
    await expect(body).not.toContainText(/does not authori[sz]e a paid conversion/i);
  });

  test('1.6 Terms and Returns have no unfilled placeholders', async ({ page }) => {
    const found = [];
    for (const path of ['/terms', '/returns']) {
      await page.goto(path);
      const text = await page.locator('body').innerText();
      for (const m of text.matchAll(/\[[^\]]*(to be set|insert|TBD|placeholder)[^\]]*\]/gi)) found.push(`${path}: ${m[0]}`);
    }
    expect(found, `Placeholders still on the pages:\n${found.join('\n')}`).toEqual([]);
  });

  test('1.7 Order page fits a phone screen', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await quietPage(page);
    await page.goto('/order');
    await page.waitForLoadState('networkidle');
    const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
    await page.screenshot({ path: test.info().outputPath('order-phone.png'), fullPage: true });
    await test.info().attach('order-phone', { path: test.info().outputPath('order-phone.png'), contentType: 'image/png' });
    expect(scroll, `Page is ${scroll}px wide on a ${width}px screen: something is cut off or scrolls sideways`).toBeLessThanOrEqual(width + 1);
    await expect(page.getByRole('button', { name: /Review order/ }).last()).toBeVisible();
    await ctx.close();
  });

  test('1.8 Waitlist on /spark-y/ in a fresh browser records landing /spark-y/ and no ad page', async ({ page }) => {
    needs('AZURE_STORAGE_CONNECTION_STRING');
    const email = dummyEmail('wl1');
    await page.addInitScript(() => { try { localStorage.removeItem('yati_wl_joined'); } catch { /* */ } });
    await page.goto('/spark-y/');
    await joinWaitlist(page, email);
    const row = await waitlistRow(email);
    expect(row.landingPath).toBe('/spark-y/');
    expect(row.adLandingPath || '').toBe('');
  });

  test('1.9 Waitlist after an ad link: landing is the signup page, adLanding is the ad page', async ({ page }) => {
    needs('AZURE_STORAGE_CONNECTION_STRING');
    const email = dummyEmail('wl2');
    await page.addInitScript(() => { try { localStorage.removeItem('yati_wl_joined'); } catch { /* */ } });
    await page.goto('/yati-flow/?utm_source=e2e&utm_medium=test&utm_campaign=e2e');
    await page.goto('/spark-y/');
    await joinWaitlist(page, email);
    const row = await waitlistRow(email);
    expect(row.landingPath).toBe('/spark-y/');
    expect(row.adLandingPath).toBe('/yati-flow/');
    expect(row.utm_source).toBe('e2e');
  });
});

/** Fills the first early-access form on the page (email, and the consent box if there is one). */
async function joinWaitlist(page, email) {
  const form = page.locator('form').filter({ has: page.locator('input[type="email"]') }).first();
  await form.scrollIntoViewIfNeeded();
  await form.locator('input[type="email"]').fill(email);
  const state = form.locator('select[id^="state-"]');
  if (await state.count()) await state.selectOption('TX');
  const zip = form.locator('input[id^="zip-"]');
  if (await zip.count()) await zip.fill('78701');
  const boxes = form.locator('input[type="checkbox"]');
  for (let i = 0; i < await boxes.count(); i++) if (await boxes.nth(i).isVisible()) await boxes.nth(i).check();
  await form.locator('button[type="submit"]').click();
  await expect(page.getByText(/You are on the list|Done\. We will email you/).first()).toBeVisible({ timeout: 30_000 });
}
