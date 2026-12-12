// Turns test-results/results.json into a short pass/fail table (for the GitHub run page).
// Usage: node summary.mjs >> "$GITHUB_STEP_SUMMARY"
import { readFileSync, existsSync } from 'node:fs';

const file = 'test-results/results.json';
if (!existsSync(file)) { console.log('No results file: the tests did not run.'); process.exit(0); }
const data = JSON.parse(readFileSync(file, 'utf8'));
const rows = [];
const walk = (suite, prefix = '') => {
  for (const s of suite.suites || []) walk(s, suite.title && !suite.title.endsWith('.js') ? `${prefix}${suite.title} › ` : prefix);
  for (const spec of suite.specs || []) {
    for (const t of spec.tests || []) {
      const r = t.results?.[t.results.length - 1] || {};
      const status = t.status === 'skipped' ? 'manual / skipped' : r.status === 'passed' ? 'pass' : 'FAIL';
      const why = r.error?.message ? r.error.message.replace(/\u001b\[[0-9;]*m/g, '').split('\n').find((l) => l.trim()) : (t.annotations?.find((a) => a.type === 'skip')?.description || '');
      rows.push({ name: `${prefix}${suite.title ? '' : ''}${spec.title}`, status, why: (why || '').slice(0, 160).replace(/\|/g, '/') });
    }
  }
};
for (const s of data.suites || []) walk(s);
const n = (st) => rows.filter((r) => r.status === st).length;
console.log(`## E2E results: ${n('pass')} pass, ${n('FAIL')} fail, ${n('manual / skipped')} manual or skipped\n`);
console.log('| Step | Result | Why |\n|---|---|---|');
for (const r of rows) console.log(`| ${r.name} | ${r.status === 'FAIL' ? '**FAIL**' : r.status} | ${r.status === 'pass' ? '' : r.why} |`);
console.log('\nScreenshots, videos and traces of each failure are in the "e2e-report" artifact (open playwright-report/index.html).');
