// Azure Table Storage and Functions helpers for the steps the manual script gives to Admin
// (moving the enrollment end date, running the daily jobs, checking rows).
import { TableClient, odata } from '@azure/data-tables';
import { env } from './env.js';
import { eventually } from './stripe.js';

const tables = new Map();
export function table(name) {
  if (!tables.has(name)) tables.set(name, TableClient.fromConnectionString(env.storage, name));
  return tables.get(name);
}

async function first(name, filter) {
  for await (const row of table(name).listEntities({ queryOptions: { filter } })) return row;
  return null;
}

/** The account row (PartitionKey "workspace") whose owner is this email, once the purchase has created it. */
export async function workspaceFor(email, { timeout = 90_000 } = {}) {
  return eventually(() => first('Workspaces', odata`PartitionKey eq 'workspace' and ownerEmail eq ${email}`), { timeout, what: `Workspaces row for ${email}` });
}

export async function findWorkspace(email) {
  return first('Workspaces', odata`PartitionKey eq 'workspace' and ownerEmail eq ${email}`);
}

export async function patchWorkspace(rowKey, fields) {
  await table('Workspaces').updateEntity({ partitionKey: 'workspace', rowKey, ...fields }, 'Merge');
}

export async function userRow(email) {
  try { return await table('Users').getEntity('user', email.toLowerCase()); } catch (e) { if (e.statusCode === 404) return null; throw e; }
}

export async function patchUser(email, fields) {
  await table('Users').updateEntity({ partitionKey: 'user', rowKey: email.toLowerCase(), ...fields }, 'Merge');
}

export async function waitlistRow(email) {
  return eventually(async () => { try { return await table('Waitlist').getEntity('waitlist', email.toLowerCase()); } catch (e) { if (e.statusCode === 404) return null; throw e; } }, { what: `Waitlist row for ${email}` });
}

/** ISO date `days` from now, in the format the reminder job compares as text (2027-01-04T03:48:16.875Z). */
export const isoInDays = (days) => new Date(Date.now() + days * 86_400_000).toISOString();

/**
 * Runs a timer function now, like Test/Run in the portal (POST /admin/functions/<name> with the master key).
 * The call returns 202 at once; the job finishes a few seconds later.
 */
export async function runFunction(name) {
  const res = await fetch(`${env.functionApp}/admin/functions/${name}`, {
    method: 'POST',
    headers: { 'x-functions-key': env.functionsKey, 'content-type': 'application/json' },
    body: JSON.stringify({ input: '' }),
  });
  if (res.status !== 202 && res.status !== 200) throw new Error(`Running ${name} failed: HTTP ${res.status} ${await res.text()}`);
  await new Promise((r) => setTimeout(r, 12_000));
}
