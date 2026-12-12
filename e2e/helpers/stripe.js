// Read-only checks against Stripe TEST mode.
import Stripe from 'stripe';
import { env } from './env.js';

let client;
export function stripe() {
  if (!client) client = new Stripe(env.stripeKey);
  return client;
}

/** Waits until fn() returns something truthy (Stripe and webhooks take a few seconds). */
export async function eventually(fn, { timeout = 90_000, every = 3_000, what = 'condition' } = {}) {
  const end = Date.now() + timeout;
  let last;
  while (Date.now() < end) {
    try {
      const v = await fn();
      if (v) return v;
    } catch (e) { last = e; }
    await new Promise((r) => setTimeout(r, every));
  }
  throw new Error(`Timed out waiting for ${what}${last ? `: ${last.message}` : ''}`);
}

export async function customerFor(email) {
  return eventually(async () => (await stripe().customers.list({ email, limit: 5 })).data[0], { what: `Stripe customer ${email}` });
}

/** All subscriptions of the customer (any status), newest first. */
export async function subscriptionsFor(email) {
  const c = await customerFor(email);
  const subs = await stripe().subscriptions.list({ customer: c.id, status: 'all', limit: 10 });
  return subs.data;
}

export async function activeSubscription(email) {
  return eventually(async () => (await subscriptionsFor(email)).find((s) => ['active', 'trialing'].includes(s.status)), { what: `active subscription for ${email}` });
}

const priceCache = new Map();
async function unitAmount(priceId) {
  if (!priceCache.has(priceId)) priceCache.set(priceId, await stripe().prices.retrieve(priceId));
  return priceCache.get(priceId).unit_amount / 100;
}

/** The subscription schedule as [{ start, end, monthly }] in dollars per month (sum of the phase's items). */
export async function schedulePhases(sub) {
  const schedId = typeof sub.schedule === 'string' ? sub.schedule : sub.schedule?.id;
  if (!schedId) return { schedule: null, phases: [] };
  const sched = await stripe().subscriptionSchedules.retrieve(schedId);
  const phases = [];
  for (const p of sched.phases) {
    let monthly = 0;
    for (const it of p.items) monthly += (await unitAmount(typeof it.price === 'string' ? it.price : it.price.id)) * (it.quantity || 1);
    phases.push({ start: new Date(p.start_date * 1000), end: p.end_date ? new Date(p.end_date * 1000) : null, monthly });
  }
  return { schedule: sched, phases };
}

/** Paid invoices of the customer, oldest first, amounts in dollars before tax. */
export async function paidInvoices(email) {
  const c = await customerFor(email);
  const list = await stripe().invoices.list({ customer: c.id, limit: 30 });
  return list.data
    .filter((i) => i.status === 'paid')
    .map((i) => ({ id: i.id, subtotal: i.subtotal / 100, total: i.total / 100, reason: i.billing_reason, created: new Date(i.created * 1000) }))
    .sort((a, b) => a.created - b.created);
}

/** One-off card payments (payment mode checkouts) are PaymentIntents without an invoice. */
export async function succeededCharges(email) {
  const c = await customerFor(email);
  const list = await stripe().charges.list({ customer: c.id, limit: 30 });
  return list.data.filter((ch) => ch.status === 'succeeded').map((ch) => ({ amount: ch.amount / 100, refunded: ch.amount_refunded / 100, created: new Date(ch.created * 1000) }));
}

export const months = (a, b) => Math.round((b - a) / (30.44 * 24 * 3600 * 1000));
