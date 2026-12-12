// Browser steps a tester does by hand: ordering, paying with the Stripe test card, signing in, the Plan page.
import { expect } from '@playwright/test';
import { env } from './env.js';

/** Turns off the marketing pop-ups (exit intent, scroll pop-up) and, once signed in, the dashboard tour. */
export async function quietPage(page, email) {
  await page.addInitScript((em) => {
    try {
      localStorage.setItem('yati_wl_joined', '1');
      if (em) localStorage.setItem(`yati_tour_done_v1:${em.toLowerCase()}`, '1');
      sessionStorage.setItem('yati_ai_consent_dismissed', '1'); // "Not now" on the AI processing question
    } catch { /* storage blocked */ }
  }, email || '');
}

const money = (s) => Number(String(s).replace(/[^0-9.]/g, ''));

/**
 * Builds a cart on /order. device: 'thread-one' | 'thread-max' | null (Spark only).
 * plan: 'Starter' | 'Plus' | 'Pro'. enroll: true = six months up front.
 * Returns the "Due today, before tax" amount shown in the summary.
 */
export async function buildCart(page, { device = 'thread-one', plan = 'Starter', enroll = true, spark = false, sparkUsers = 1 } = {}) {
  await page.goto(device === 'thread-max' ? '/order?device=thread-max' : '/order');
  if (!device) {
    await page.getByRole('radio', { name: 'Spark only' }).click();
  } else {
    await page.getByRole('radiogroup', { name: 'Device' }).getByRole('radio', { name: device === 'thread-max' ? /Thread Max/ : /Thread One/ }).click();
    await page.getByRole('button', { name: enroll ? '6 months upfront' : 'Monthly', exact: true }).click();
    await page.getByRole('radiogroup', { name: 'Thread plan' }).getByRole('radio', { name: new RegExp(`^${plan}`) }).click();
    if (spark) await page.getByLabel('Add Spark Business').check();
  }
  if (spark || !device) for (let i = 1; i < sparkUsers; i++) await page.getByRole('button', { name: 'One more user' }).click();
  const summary = page.getByRole('complementary', { name: 'Your order' });
  const due = await summary.getByText('Due today, before tax').locator('xpath=..').locator('span').last().innerText();
  return money(due);
}

/** Order page -> Checkout -> Stripe form. Refuses to continue unless Stripe answered with a TEST session. */
export async function startCheckout(page, email) {
  await page.getByRole('button', { name: /Review order/ }).first().click();
  await expect(page).toHaveURL(/\/checkout/);
  await page.locator('#co-email').fill(email);
  await page.getByLabel(/Yes, I am 18 or older/).check();
  const consent = page.getByLabel(/I agree to pay/);
  if (await consent.count()) await consent.check();
  const firstCharge = money(await page.getByText('First charge before tax*').locator('xpath=..').locator('span').last().innerText());
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/checkout/order') && r.request().method() === 'POST'),
    page.getByRole('button', { name: 'Continue to payment' }).click(),
  ]);
  const body = await res.json().catch(() => ({}));
  if (!res.ok()) throw new Error(`Checkout was refused: HTTP ${res.status()} ${JSON.stringify(body)}`);
  if (!String(body.clientSecret || '').startsWith('cs_test_')) {
    throw new Error('Stripe did not answer with a TEST checkout session (cs_test_). The site may be on live keys: stopping before paying.');
  }
  return { firstCharge, session: body };
}

async function fillIfVisible(loc, value) {
  if (await loc.count() && await loc.first().isVisible() && !(await loc.first().inputValue().catch(() => ''))) { await loc.first().fill(value); return true; }
  return false;
}

/** Lists the fields of Stripe's payment form in the log, so a changed form can be fixed from the run log alone. */
async function logStripeForm(page) {
  console.log(`[stripe frames] ${page.frames().map((f) => f.url().slice(0, 90)).join(' , ')}`);
  for (const f of page.frames()) {
    if (!/stripe\.com/.test(f.url())) continue;
    const fields = await f.evaluate(() => [...document.querySelectorAll('input, select, button, textarea')].map((el) => {
      const r = el.getBoundingClientRect();
      return `${el.tagName.toLowerCase()} id=${el.id || '-'} name=${el.name || '-'} testid=${el.dataset.testid || '-'} label=${(el.getAttribute('aria-label') || el.placeholder || el.innerText || '').trim().slice(0, 40)} ${r.width > 0 && r.height > 0 ? 'VISIBLE' : 'hidden'}`;
    })).catch(() => []);
    const errors = await f.evaluate(() => [...document.querySelectorAll('[role="alert"], .FieldError, [class*="Error"]')].map((el) => el.innerText.trim()).filter(Boolean).slice(0, 10)).catch(() => []);
    if (errors.length) console.log(`[stripe form errors] ${errors.join(' | ')}`);
    if (fields.length) console.log(`[stripe form] ${f.url().slice(0, 80)}\n  ${fields.join('\n  ')}`);
  }
}

/** Pays in Stripe's embedded checkout with the 4242 test card. withShipping: fill a US shipping address (device orders). */
export async function payWithTestCard(page, opts = {}) {
  try {
    await fillStripeForm(page, opts);
  } catch (e) {
    await logStripeForm(page);
    throw e;
  }
}

/** Finds the card number, expiry and CVC fields in whichever Stripe frame holds them (Checkout ids or Payment Element names). */
async function findCardFrame(page, timeout = 45_000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    for (const f of page.frames()) {
      if (!/stripe/.test(f.url())) continue;
      for (const [n, e, c, z] of [['#cardNumber', '#cardExpiry', '#cardCvc', '#billingPostalCode'], ['input[name="number"]', 'input[name="expiry"]', 'input[name="cvc"]', 'input[name="postalCode"]'], ['input[name="cardnumber"]', 'input[name="exp-date"]', 'input[name="cvc"]', 'input[name="postal"]']]) {
        const number = f.locator(n).first();
        if (await number.isVisible().catch(() => false)) return { number, expiry: f.locator(e).first(), cvc: f.locator(c).first(), postal: f.locator(z).first() };
      }
    }
    await page.waitForTimeout(1_000);
  }
  throw new Error('The card number field never appeared in the Stripe form.');
}

async function fillStripeForm(page, { withShipping = true, card = '4242424242424242' } = {}) {
  const frame = page.frameLocator('iframe[name="embedded-checkout"], iframe[src*="checkout.stripe.com"]').first();
  // The card section may start open (card fields showing) or closed (a "Pay with card" button): wait for whichever is visible.
  await expect(frame.locator('#cardNumber:visible, [data-testid="card-accordion-item-button"]:visible, #shippingAddressLine1:visible').first()).toBeVisible({ timeout: 45_000 });
  if (withShipping) {
    await fillIfVisible(frame.locator('#shippingName'), 'E2E Test Buyer');
    const manual = frame.getByText(/Enter address manually/i);
    if (await manual.count() && await manual.first().isVisible()) await manual.first().click();
    await frame.locator('#shippingAddressLine1').fill('500 W 2nd St');
    await frame.locator('#shippingAddressLine1').press('Escape'); // closes address suggestions
    await fillIfVisible(frame.locator('#shippingLocality'), 'Austin');
    await fillIfVisible(frame.locator('#shippingPostalCode'), '78701');
    const state = frame.locator('#shippingAdministrativeArea');
    if (await state.count() && await state.isVisible()) await state.selectOption('TX');
  }
  // The card section can load late (when scrolled into view) and its fields can sit in a nested Stripe frame.
  await frame.locator('[data-testid="hosted-payment-submit-button"]').scrollIntoViewIfNeeded().catch(() => {});
  const cardTab = frame.locator('[data-testid="card-accordion-item-button"]');
  if (await cardTab.count() && !(await frame.locator('#cardNumber').isVisible().catch(() => false))) {
    await cardTab.dispatchEvent('click').catch(() => {});
  }
  const cardFrame = await findCardFrame(page);
  await cardFrame.number.fill(card);
  await cardFrame.expiry.fill('12 / 34');
  await cardFrame.cvc.fill('123');
  if (cardFrame.postal) await fillIfVisible(cardFrame.postal, '78701');
  await fillIfVisible(frame.locator('#phoneNumber'), '(512) 555-0123');
  await fillIfVisible(frame.locator('#billingName'), 'E2E Test Buyer');
  await frame.locator('[data-testid="hosted-payment-submit-button"], button.SubmitButton').first().click();
}

/** Waits for the order confirmation page and returns the order number. */
export async function waitForConfirmation(page) {
  await expect(page).toHaveURL(/\/order\/confirmed/, { timeout: 90_000 });
  const line = page.getByText(/Order number:/);
  await expect(line).toBeVisible({ timeout: 90_000 });
  return (await line.innerText()).replace(/.*Order number:\s*/, '').trim();
}

/**
 * Whole purchase as a new customer. Returns { due, firstCharge, orderId }.
 * Builds the cart on /order and opens Checkout (so the prices shown are checked), then pays through the API's
 * test-mode-only /api/test/paid-order with Stripe's test card: Stripe's payment page shows a captcha to automated
 * browsers. Set E2E_PAY_ON_STRIPE_PAGE=1 to pay on Stripe's page instead (may stop at the captcha).
 */
export async function buy(page, email, cart) {
  const due = await buildCart(page, cart);
  if (process.env.E2E_PAY_ON_STRIPE_PAGE) {
    const { firstCharge } = await startCheckout(page, email);
    await payWithTestCard(page, { withShipping: cart.device !== null });
    let orderId;
    try {
      orderId = await waitForConfirmation(page);
    } catch (e) {
      await logStripeForm(page); // the payment did not go through: show what the form says
      throw e;
    }
    return { due, firstCharge, orderId };
  }
  await page.getByRole('button', { name: /Review order/ }).first().click();
  await expect(page).toHaveURL(/\/checkout/);
  const firstCharge = money(await page.getByText('First charge before tax*').locator('xpath=..').locator('span').last().innerText());
  const selection = await page.evaluate(() => JSON.parse(sessionStorage.getItem('yati_order_selection')));
  if (!env.orderToken) throw new Error('E2E_ORDER_TOKEN is not set: it is needed to place test orders. See e2e/README.md.');
  const res = await page.request.post(`${env.apiBase}/api/test/paid-order`, { headers: { 'x-e2e-token': env.orderToken }, data: { email, selection }, timeout: 150_000 }); // creates the Stripe objects and runs the order steps
  const body = await res.json().catch(() => ({}));
  if (res.status() === 404) throw new Error('The API has no test order endpoint (yati-api #48 not deployed, or E2E_ORDER_TOKEN differs from the Azure setting, or Stripe is not on a test key).');
  if (!res.ok()) throw new Error(`Test order refused: HTTP ${res.status()} ${JSON.stringify(body)}`);
  expect(body.status, `order ${body.orderId} status`).toBe('confirmed');
  expect(body.firstChargeCents / 100, 'charged what Checkout showed').toBe(firstCharge);
  return { due, firstCharge, orderId: body.orderId };
}

/** Signs in with email and password (the account must already exist and be verified), and clears the Terms gate. */
export async function signIn(page, email, password = env.password) {
  await page.goto('/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 45_000 });
  await clearGates(page);
}

/** Accepts the Terms screen and skips the tour if they appear. The Terms screen shows once the account details have loaded. */
export async function clearGates(page) {
  await page.waitForResponse((r) => r.url().includes('/api/entitlements'), { timeout: 20_000 }).catch(() => {});
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
  const terms = page.getByRole('dialog', { name: 'Review and accept our Terms' });
  if (await terms.isVisible({ timeout: 4_000 }).catch(() => false) || await terms.waitFor({ state: 'visible', timeout: 4_000 }).then(() => true).catch(() => false)) {
    await terms.getByRole('checkbox').check();
    await terms.getByRole('button', { name: 'Accept and continue' }).click();
    await expect(terms).toHaveCount(0, { timeout: 30_000 });
    await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
  }
  // The AI processing question: answer "not now" (its first button) if it still shows.
  const ai = page.locator('div[role="dialog"][aria-labelledby="ai-consent-title"]');
  if (await ai.isVisible({ timeout: 2_000 }).catch(() => false)) await ai.getByRole('button').first().click();
  const tour = page.getByRole('dialog', { name: 'Dashboard tour' });
  if (await tour.isVisible({ timeout: 3_000 }).catch(() => false)) await tour.getByRole('button', { name: 'Skip tour' }).click();
}

export async function openPlanPage(page) {
  await page.goto('/dashboard/plan');
  await clearGates(page);
  await expect(page.getByRole('heading', { name: 'Your Plan' })).toBeVisible();
  await expect(page.getByText('Loading', { exact: false })).toHaveCount(0, { timeout: 30_000 }).catch(() => {});
}

/** The current plan's name under "Your Plan" (for example "Thread Starter"). */
export const planName = (page) => page.getByRole('main').getByRole('heading', { level: 2 }).first();

/** The plan card on the Plan page, e.g. planCard(page, 'Plus plan'). */
export const planCard = (page, name) => page.locator('div.rounded-2xl').filter({ has: page.locator('h4', { hasText: new RegExp(`^${name}$`) }) });

/** Clicks Confirm in the plan dialog and returns the result dialog's text. */
export async function confirmAndRead(page) {
  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  const done = page.getByRole('dialog', { name: /Plan updated|Plan not changed/ });
  await expect(done).toBeVisible({ timeout: 60_000 });
  const text = await done.innerText();
  await done.getByRole('button', { name: 'OK' }).click();
  return text;
}
