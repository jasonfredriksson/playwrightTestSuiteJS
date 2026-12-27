import { test, expect } from './fixtures';
import { HealablePage } from 'playwright-self-healing';
import { ManagerPage } from '../pages/manager/ManagerPage';
import { LoginPage } from '../pages/login/LoginPage';

async function managerLogin(
  healablePage: HealablePage
): Promise<{ loginPage: LoginPage; managerPage: ManagerPage }> {
  const loginPage = new LoginPage(healablePage);
  const managerPage = new ManagerPage(healablePage);
  await loginPage.navigate();
  await loginPage.clickBankManagerLogin();
  await expect(healablePage.page).toHaveURL(/#\/manager/);
  return { loginPage, managerPage };
}

test.describe('Manager Edge Cases', () => {
  // ── Navigation ──────────────────────────────────────────────────────────────

  test('home button returns to login page', async ({ healablePage }) => {
    const { loginPage, managerPage } = await managerLogin(healablePage);

    await test.step('Click Home', () => managerPage.clickHome());

    await expect(healablePage.page).toHaveURL(/#\/login/);
    await expect(await loginPage.customerLoginButton.resolved()).toBeVisible();
    await expect(await loginPage.bankManagerLoginButton.resolved()).toBeVisible();
  });

  // ── Customer table ──────────────────────────────────────────────────────────

  test('customer table has correct column headers', async ({ healablePage }) => {
    const { managerPage } = await managerLogin(healablePage);

    await test.step('Navigate to Customers', () => managerPage.clickCustomers());
    await managerPage.waitForCustomerTable();

    // Banking Project uses td elements for column headers
    const headerRow = healablePage.page.locator('table tr').first();
    for (const header of ['First Name', 'Last Name', 'Post Code', 'Account Number', 'Delete']) {
      await expect(headerRow).toContainText(header, { timeout: 10000 });
    }
  });

  test('customer row count increases after add', async ({ healablePage, testData }) => {
    const { managerPage } = await managerLogin(healablePage);
    const customer = testData.manager_customers.count_test;

    await test.step('Navigate to Customers', () => managerPage.clickCustomers());
    await managerPage.waitForCustomerTable();
    const rowsBefore = await healablePage.page.locator('tbody tr').count();

    await test.step(`Add customer ${customer.first_name} ${customer.last_name}`, () =>
      managerPage.addCustomer(customer)
    );
    await test.step('Navigate to Customers', () => managerPage.clickCustomers());
    await managerPage.waitForCustomerTable();

    expect(await healablePage.page.locator('tbody tr').count()).toBe(rowsBefore + 1);
  });

  test('customer search filters table results', async ({ healablePage, testData }) => {
    const { managerPage } = await managerLogin(healablePage);
    const customer = testData.manager_customers.search_test;

    await test.step(`Add customer ${customer.first_name} ${customer.last_name}`, () =>
      managerPage.addCustomer(customer)
    );
    await test.step('Navigate to Customers', () => managerPage.clickCustomers());
    await managerPage.waitForCustomerTable();
    const totalRows = await healablePage.page.locator('tbody tr').count();

    await test.step(`Search for ${customer.first_name}`, () =>
      managerPage.searchCustomer(customer.first_name)
    );
    await expect(managerPage.customerRow(customer.first_name, customer.last_name)).toBeVisible();
    await expect.poll(async () => healablePage.page.locator('tbody tr').count()).toBeLessThan(totalRows);

    const filteredRows = await healablePage.page.locator('tbody tr').count();
    expect(filteredRows).toBeLessThan(totalRows);
    await expect(managerPage.customerRow(customer.first_name, customer.last_name)).toBeVisible();
  });

  test('duplicate customer add does not crash', async ({ healablePage, testData }) => {
    const { managerPage } = await managerLogin(healablePage);
    const customer = testData.manager_customers.duplicate_test;

    await test.step('Add customer (1st)', () => managerPage.addCustomer(customer));
    await test.step('Add customer (2nd — duplicate)', () => managerPage.addCustomer(customer));
    await test.step('Navigate to Customers', () => managerPage.clickCustomers());

    await managerPage.waitForCustomerTable();
    expect(
      await healablePage.page
        .locator(`tbody tr:has-text('${customer.first_name}'):has-text('${customer.last_name}')`)
        .count()
    ).toBeGreaterThanOrEqual(1);
  });

  // ── Account management ──────────────────────────────────────────────────────

  test('open accounts in all three currencies', async ({ healablePage, testData }) => {
    const { managerPage } = await managerLogin(healablePage);
    const customer = testData.manager_customers.all_currencies_test;

    await test.step(`Add customer ${customer.first_name} ${customer.last_name}`, () =>
      managerPage.addCustomer(customer)
    );

    for (const currency of [testData.currencies.dollar, testData.currencies.pound, testData.currencies.rupee]) {
      await test.step(`Open ${currency} account`, () => managerPage.openAccount(customer, currency));
    }

    await test.step('Navigate to Customers', () => managerPage.clickCustomers());
    await expect(managerPage.customerRow(customer.first_name, customer.last_name).locator('td').nth(3)).not.toBeEmpty();
  });

  const currencyKeys = ['dollar', 'pound', 'rupee'] as const;

  for (const currencyKey of currencyKeys) {
    test(`open account sets non-empty account number - ${currencyKey}`, async ({ healablePage, testData }) => {
      const { managerPage } = await managerLogin(healablePage);
      const currency = testData.currencies[currencyKey];
      const customer = {
        first_name: `AC${currencyKey.charAt(0).toUpperCase() + currencyKey.slice(1)}`,
        last_name: 'Edge',
        postcode: '00100',
      };

      await test.step(`Add customer ${customer.first_name}`, () => managerPage.addCustomer(customer));
      await test.step(`Open ${currency} account`, () => managerPage.openAccount(customer, currency));
      await test.step('Navigate to Customers', () => managerPage.clickCustomers());

      await expect(
        managerPage.customerRow(customer.first_name, customer.last_name).locator('td').nth(3)
      ).not.toBeEmpty();
    });
  }

  // ── Form validation ─────────────────────────────────────────────────────────

  const missingFieldCases = [
    { missingField: 'first_name', fillFirst: '', fillLast: 'Validation', fillPost: '10000' },
    { missingField: 'last_name', fillFirst: 'Val', fillLast: '', fillPost: '10001' },
    { missingField: 'postcode', fillFirst: 'Val', fillLast: 'Validation', fillPost: '' },
  ] as const;

  for (const { missingField, fillFirst, fillLast, fillPost } of missingFieldCases) {
    test(`add customer with missing ${missingField} does not add row`, async ({ healablePage }) => {
      const { managerPage } = await managerLogin(healablePage);

      await test.step('Navigate to Customers', () => managerPage.clickCustomers());
      await managerPage.waitForCustomerTable();
      const rowsBefore = await healablePage.page.locator('tbody tr').count();

      await test.step(`Submit form with missing ${missingField}`, async () => {
        await managerPage.clickAddCustomer();
        if (fillFirst) await managerPage.fillFirstName(fillFirst);
        if (fillLast) await managerPage.fillLastName(fillLast);
        if (fillPost) await managerPage.fillPostCode(fillPost);
        await managerPage.addCustomerSubmitButton.click();
        await expect(managerPage.addCustomerSubmitButton).toBeVisible();
      });

      await test.step('Navigate to Customers', () => managerPage.clickCustomers());
      await managerPage.waitForCustomerTable();
      expect(await healablePage.page.locator('tbody tr').count()).toBe(rowsBefore);
    });
  }
});
