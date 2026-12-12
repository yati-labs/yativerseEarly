# Dummy-user end-to-end tests

Automated version of the manual test script (Parts 1, 2, 3, 4, 6 and 8). Each run creates new dummy users, buys on the
website with the Stripe **test** card, and checks the website, Stripe and Azure. When a step fails you get a
screenshot of the screen at that moment, a video and a trace.

What stays manual: the iPhone app (Parts 5 and 7, and 4.4/4.5), reading the emails themselves, the Stripe
"Run simulation" check (2.5), anything that needs a month to pass (2.10), usage over 80% (4.11), and Part 9.
These show as "manual / skipped" in the results.

## Run it

GitHub > **Actions** > **E2E dummy-user tests** > **Run workflow**.

- *Site to test*: `https://yativerse.ai` while it is on Stripe test keys, or a preview address.
- *Which parts*: leave empty for everything, or for example `part1 part3`.

A full run takes about 20 to 30 minutes. When it finishes:

- The run page shows a table: each step with pass, **FAIL** (and why) or manual.
- Download the **e2e-report** artifact, unzip it, open `playwright-report/index.html`. Click a failed step to see its
  screenshot, video and trace.

Steps in one part run in order; if one fails, the rest of that part is skipped (they build on it).

## How the tests pay

Stripe's payment page shows a captcha to automated browsers, so the tests do not pay there. They build the cart on
/order and open Checkout (checking the prices shown), then place the order through the API's test-mode-only
`/api/test/paid-order`, which pays with Stripe's test card and runs the same steps as a real checkout (order, access,
price schedule, emails). It only works when Stripe is on a test key, the token matches and the email has `+e2e-`.
Stripe's payment page itself is checked by hand (step 2.1 of the manual script).

## Safety

- The tests stop **before paying** unless Stripe answers with a test checkout session (`cs_test_`), and they refuse
  to start with a live Stripe key. Once yativerse.ai is on live keys, point the run at a test-mode preview site.
- Dummy emails look like `minikanva+e2e-<run>-t1@gmail.com`, so every email lands in the minikanva inbox and is easy to
  filter. Part 4 and Part 6 change only the dummy users' rows in Azure, and Part 4 puts the dates back at the end.
- The tests write to the same Azure tables the site uses. Dummy rows can be found by the `+e2e-` in the email.

## Settings (GitHub > Settings > Secrets and variables > Actions)

| Secret | Where to get it | Used for |
|---|---|---|
| `STRIPE_TEST_SECRET_KEY` | Stripe sandbox > Developers > API keys > Secret key (`sk_test_...`). A restricted key with read access to customers, subscriptions, subscription schedules, invoices, charges and prices also works. | Checking charges and schedules |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | The same value as the `FIREBASE_SERVICE_ACCOUNT_JSON` setting on the Azure Function App | Creating dummy sign-ins that are already email-verified |
| `AZURE_STORAGE_CONNECTION_STRING` | Storage account `yatistore7421` > Security + networking > Access keys > Connection string | Reading rows, moving enrollment dates (Part 4), fast-forwarding deletion (6.11) |
| `AZURE_FUNCTIONS_MASTER_KEY` | Function App `yati-api-7421` > Functions > App keys > `_master` | Running the reminder and deletion jobs now instead of at their daily time |
| `E2E_ORDER_TOKEN` | A long random value you make up (40+ characters). Put the **same value** in the Azure Function App as the app setting `E2E_ORDER_TOKEN`. | Placing paid test orders (see below) |
| `E2E_PASSWORD` (optional) | Any strong password | Password of the dummy sign-ins |

| Variable (optional) | Default |
|---|---|
| `E2E_EMAIL_LOCAL` | `minikanva` |
| `E2E_EMAIL_DOMAIN` | `gmail.com` |

A step that needs a missing secret is skipped with the reason, so Part 1 runs with no secrets at all.

## Run on a computer

```
cd e2e
npm ci
npx playwright install chromium
STRIPE_TEST_SECRET_KEY=sk_test_... FIREBASE_SERVICE_ACCOUNT_JSON='{...}' npx playwright test part2
npx playwright show-report
```

## Changing the tests

- Prices to check are in `helpers/env.js` (`PRICES`). Keep them in step with the Prices sheet of the manual script.
- Ordering, paying, signing in and the Plan page are in `helpers/site.js`. Stripe's payment form fields are filled
  there; if Stripe changes its form, that is the one place to fix.
- One file per part in `tests/`. Test names start with the step number from the manual script.
