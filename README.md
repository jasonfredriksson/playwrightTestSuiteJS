# Banking Automation Suite

Playwright end-to-end tests for the [XYZ Bank Angular demo](https://www.globalsqa.com/angularJs-protractor/BankingProject/#/). This repository is a QA portfolio project: a Page Object Model suite with customer, manager, edge-case, and negative coverage, plus [playwright-self-healing](https://www.npmjs.com/package/playwright-self-healing) for locator recovery.

The suite targets only that public demo application. It does not use credentials, paid services, or a private environment.

[![Playwright Tests](https://github.com/jasonfredriksson/playwrightTestSuiteJS/actions/workflows/ci.yml/badge.svg)](https://github.com/jasonfredriksson/playwrightTestSuiteJS/actions/workflows/ci.yml)

## What the suite covers

| Spec | Focus |
| --- | --- |
| `tests/customer-workflows.spec.ts` | Customer login, deposit, withdrawal, and balance after mixed transactions |
| `tests/customer-edge-cases.spec.ts` | All demo customers, account details, logout, field reset, and transaction history |
| `tests/manager-workflows.spec.ts` | Manager login, add customer, open account, and delete customer |
| `tests/manager-edge-cases.spec.ts` | Home navigation, table headers, search, duplicates, currencies, and required-field checks |
| `tests/negative-scenarios.spec.ts` | Overdraft, empty/zero/negative amounts, HTML5 input type, and a large deposit boundary |

Demo customer names keep the spelling used by the application (`Hermoine Granger`, `Ron Weasly`). The withdrawal tab is labeled `Withdrawl` in the UI, and the page objects use that label.

## Architecture

Page objects live in `pages/` and receive a `HealablePage` from `playwright-self-healing`. Specs do not declare locators; table rows and headers are exposed by `CustomerPage` and `ManagerPage`.

- **`healablePage.*`** — interactive controls (buttons, inputs, dropdowns) where healing is active
- **`page.*`** — assertion targets and locators that need `.first()`, `.nth()`, or `.last()`, which `HealableLocator` does not support

Asserting on a `HealableLocator` requires resolving it first:

```ts
await expect(await locator.resolved()).toBeVisible();
```

When a locator fails, the library scores DOM candidates against a snapshot from an earlier successful run. Healing applies only to element lookup. `expect()` assertions stay strict.

`playwright-self-healing` is installed from npm at `^1.0.0`. That is the latest published package. The library repository is at 1.1.0, which is not on npm yet, so this suite stays on the published release.

## Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
- npm (included with Node.js)
- Git

Check versions:

```sh
node -v
npm -v
```

## Setup on Linux

```sh
git clone https://github.com/jasonfredriksson/playwrightTestSuiteJS.git
cd playwrightTestSuiteJS
npm ci
npx playwright install --with-deps chromium
```

Optional local overrides:

```sh
cp .env.example .env
```

## Setup on Windows

In PowerShell:

```powershell
git clone https://github.com/jasonfredriksson/playwrightTestSuiteJS.git
cd playwrightTestSuiteJS
npm ci
npx playwright install chromium
```

Optional local overrides:

```powershell
Copy-Item .env.example .env
```

`--with-deps` is a Linux helper for OS libraries. On Windows, `npx playwright install chromium` is enough.

## Running tests

Tests run headless by default.

```sh
npm test                   # headless, all suites
npm run test:headed        # headed — watch the browser
npm run test:customer      # customer workflow and edge-case specs
npm run test:manager       # manager workflow and edge-case specs
npm run test:negative      # negative scenarios
npm run typecheck          # TypeScript check without emitting files
npx playwright show-report # HTML report after a run
```

Headed mode from the environment:

**Linux / macOS / Git Bash**

```sh
HEADLESS=false npm test
```

**Windows PowerShell**

```powershell
$env:HEADLESS="false"; npm test
```

**Windows Command Prompt**

```bat
set HEADLESS=false&& npm test
```

The HTML report is written to `playwright-report/`. Failure screenshots, videos, and traces go to `test-results/`. Self-healing output is written under `.healing-data/`.

To record a self-healing demo: run once to seed snapshots, break a selector in a page object, then run again.

## Continuous integration

GitHub Actions runs typecheck and the full Chromium suite on pull requests and on `main`. The workflow installs dependencies with `npm ci`, installs Chromium, and uploads the Playwright report.

## Project structure

```
pages/
  base/BasePage.ts        shared navigation and auth buttons
  login/LoginPage.ts
  customer/CustomerPage.ts
  manager/ManagerPage.ts
tests/
  fixtures.ts             test + testData fixtures
  customer-workflows.spec.ts
  customer-edge-cases.spec.ts
  manager-workflows.spec.ts
  manager-edge-cases.spec.ts
  negative-scenarios.spec.ts
  test-data.json
types/
  test-data.types.ts
  playwright-self-healing.d.ts
.github/workflows/ci.yml
```

## Notes

Architecture decisions (POM structure, two-tier locators, test data shape) belong to this suite. The tests exercise the public XYZ Bank demo only.
