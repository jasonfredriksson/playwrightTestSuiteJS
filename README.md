# Playwright Test Suite — XYZ Bank

End-to-end tests for the [XYZ Bank Angular demo](https://www.globalsqa.com/angularJs-protractor/BankingProject/#/) using [Playwright](https://playwright.dev) and [playwright-self-healing](https://www.npmjs.com/package/playwright-self-healing).

## Self-healing selectors

`playwright-self-healing` wraps Playwright's `Page` and returns `HealableLocator` objects. When a locator fails to find an element, the library scores DOM candidates across six dimensions (text, attributes, structure, visual position, tag, ARIA) against a snapshot taken on the first run. If a match clears the confidence threshold, the test continues and the healed locator is reported.

Page objects use two locator tiers:
- **`healablePage.*`** — interactive elements (buttons, inputs, dropdowns) where healing is active
- **`page.*`** — read-only assertion targets and elements requiring `.first()` / `.nth()` / `.last()`, which `HealableLocator` does not support

Asserting on a `HealableLocator` requires resolving it first: `expect(await locator.resolved()).toBeVisible()`.

## Running tests

```sh
npm test                   # headless, all suites
HEADLESS=false npm test    # headed — watch the browser
npx playwright show-report # HTML report after a run
```

To record a self-healing demo: run once to seed snapshots, break a selector in a page object, run again. Use `video: 'on'` and `slowMo: 1000` in `playwright.config.ts` to capture the healing moment.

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
types/test-data.types.ts
```

## Built with AI

Architecture decisions (POM structure, two-tier locators, test data shape) were mine. Claude accelerated the typing.
