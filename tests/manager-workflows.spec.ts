import { test, expect } from './fixtures';
import { LoginPage } from '../pages/login/LoginPage';
import { ManagerPage } from '../pages/manager/ManagerPage';

test.describe('Manager Workflows', () => {
  test('manager login and verify actions', async ({ healablePage }) => {
    const loginPage = new LoginPage(healablePage);
    const managerPage = new ManagerPage(healablePage);

    await test.step('Navigate', () => loginPage.navigate());
    await test.step('Bank Manager Login', () => loginPage.clickBankManagerLogin());

    await expect(healablePage.page).toHaveURL(/#\/manager/);
    await expect(managerPage.addCustomerButton).toBeVisible();
    await expect(await managerPage.openAccountButton.resolved()).toBeVisible();
    await expect(await managerPage.customersButton.resolved()).toBeVisible();
  });

  test('add customer and verify in table', async ({ healablePage, testData }) => {
    const loginPage = new LoginPage(healablePage);
    const managerPage = new ManagerPage(healablePage);
    const customer = testData.manager_customers.john_doe;

    await test.step('Login', async () => {
      await loginPage.navigate();
      await loginPage.clickBankManagerLogin();
    });
    await test.step(`Add customer ${customer.first_name} ${customer.last_name}`, () =>
      managerPage.addCustomer(customer)
    );
    await test.step('Navigate to Customers', () => managerPage.clickCustomers());

    const customerRow = managerPage.customerRow(customer.first_name, customer.last_name);
    await expect(customerRow).toBeVisible();
    await expect(customerRow.locator('td').nth(3)).toBeEmpty();
  });

  test('add account and verify account number', async ({ healablePage, testData }) => {
    const loginPage = new LoginPage(healablePage);
    const managerPage = new ManagerPage(healablePage);
    const customer = testData.manager_customers.jane_smith;
    const currency = testData.currencies.dollar;

    await test.step('Login', async () => {
      await loginPage.navigate();
      await loginPage.clickBankManagerLogin();
    });
    await test.step(`Add customer ${customer.first_name} ${customer.last_name}`, () =>
      managerPage.addCustomer(customer)
    );
    await test.step(`Open ${currency} account`, () => managerPage.openAccount(customer, currency));
    await test.step('Navigate to Customers', () => managerPage.clickCustomers());

    const customerRow = managerPage.customerRow(customer.first_name, customer.last_name);
    await expect(customerRow.locator('td').nth(3)).not.toBeEmpty();
  });

  test('delete customer', async ({ healablePage, testData }) => {
    const loginPage = new LoginPage(healablePage);
    const managerPage = new ManagerPage(healablePage);
    const customer = testData.manager_customers.delete_test;

    await test.step('Login', async () => {
      await loginPage.navigate();
      await loginPage.clickBankManagerLogin();
    });
    await test.step(`Add customer ${customer.first_name} ${customer.last_name}`, () =>
      managerPage.addCustomer(customer)
    );
    await test.step('Navigate to Customers', () => managerPage.clickCustomers());

    await expect(managerPage.customerRow(customer.first_name, customer.last_name)).toBeVisible();

    await test.step('Delete customer', () =>
      managerPage.deleteCustomer(customer.first_name, customer.last_name, customer.postcode)
    );

    await expect(
      managerPage.customerRowFull(customer.first_name, customer.last_name, customer.postcode)
    ).not.toBeVisible();
  });
});
