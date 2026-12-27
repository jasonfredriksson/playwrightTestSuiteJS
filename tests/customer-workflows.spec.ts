import { test, expect } from './fixtures';
import { LoginPage } from '../pages/login/LoginPage';
import { CustomerPage } from '../pages/customer/CustomerPage';

test.describe('Customer Workflows', () => {
  test('login and verify welcome message', async ({ healablePage, testData }) => {
    const loginPage = new LoginPage(healablePage);
    const customerPage = new CustomerPage(healablePage);
    const customerName = testData.customers.harry_potter;

    await test.step('Navigate', () => loginPage.navigate());
    await test.step('Customer Login', () => loginPage.clickCustomerLogin());
    await test.step(`Select ${customerName}`, () => customerPage.selectUser(customerName));
    await test.step('Log in', () => customerPage.clickLogin());

    await expect(healablePage.page).toHaveURL(/#\/account/);
    await expect(customerPage.welcomeMessage).toBeVisible();
    await expect(customerPage.welcomeMessage).toContainText(customerName);
  });

  test('deposit with success message', async ({ healablePage, testData }) => {
    const loginPage = new LoginPage(healablePage);
    const customerPage = new CustomerPage(healablePage);
    const { hermoine_granger: customerName } = testData.customers;
    const depositAmount = testData.amounts.deposit_small;

    await test.step('Login', async () => {
      await loginPage.navigate();
      await loginPage.clickCustomerLogin();
      await customerPage.selectUser(customerName);
      await customerPage.clickLogin();
    });
    await test.step(`Deposit ${depositAmount}`, async () => {
      await customerPage.clickDeposit();
      await customerPage.fillDepositAmount(depositAmount);
      await customerPage.confirmDeposit();
    });

    await customerPage.waitForTransactionMessage();
    await expect(customerPage.successMessage).toHaveText(testData.validation_messages.deposit_successful);
  });

  test('withdrawal with success message', async ({ healablePage, testData }) => {
    const loginPage = new LoginPage(healablePage);
    const customerPage = new CustomerPage(healablePage);
    const { hermoine_granger: customerName } = testData.customers;

    await test.step('Login', async () => {
      await loginPage.navigate();
      await loginPage.clickCustomerLogin();
      await customerPage.selectUser(customerName);
      await customerPage.clickLogin();
    });
    await test.step(`Deposit ${testData.amounts.deposit_xlarge}`, async () => {
      await customerPage.clickDeposit();
      await customerPage.fillDepositAmount(testData.amounts.deposit_xlarge);
      await customerPage.confirmDeposit();
    });
    await test.step(`Withdraw ${testData.amounts.withdrawal_large}`, async () => {
      await customerPage.clickWithdrawal();
      await customerPage.fillWithdrawalAmount(testData.amounts.withdrawal_large);
      await customerPage.confirmWithdrawal();
    });

    await customerPage.waitForTransactionMessage();
    await expect(customerPage.successMessage).toHaveText(testData.validation_messages.withdrawal_successful);
  });

  test('multiple transactions validate balance', async ({ healablePage, testData }) => {
    const loginPage = new LoginPage(healablePage);
    const customerPage = new CustomerPage(healablePage);
    const { hermoine_granger: customerName } = testData.customers;
    const amounts = testData.amounts;

    await test.step('Login', async () => {
      await loginPage.navigate();
      await loginPage.clickCustomerLogin();
      await customerPage.selectUser(customerName);
      await customerPage.clickLogin();
    });

    const initialBalance = await customerPage.getBalanceText();

    for (const amount of [amounts.deposit_small, amounts.deposit_medium, amounts.deposit_large]) {
      await test.step(`Deposit ${amount}`, async () => {
        await customerPage.clickDeposit();
        await customerPage.fillDepositAmount(amount);
        await customerPage.confirmDeposit();
        await customerPage.waitForTransactionMessage();
        await expect(customerPage.successMessage).toHaveText(testData.validation_messages.deposit_successful);
      });
    }

    for (const amount of [amounts.withdrawal_small, amounts.withdrawal_medium, amounts.withdrawal_large]) {
      await test.step(`Withdraw ${amount}`, async () => {
        await customerPage.clickWithdrawal();
        await customerPage.fillWithdrawalAmount(amount);
        await customerPage.confirmWithdrawal();
        await customerPage.waitForTransactionMessage();
        await expect(customerPage.successMessage).toHaveText(testData.validation_messages.withdrawal_successful);
      });
    }

    const finalBalance = await customerPage.getBalanceText();
    const expectedChange =
      parseInt(amounts.deposit_small) +
      parseInt(amounts.deposit_medium) +
      parseInt(amounts.deposit_large) -
      parseInt(amounts.withdrawal_small) -
      parseInt(amounts.withdrawal_medium) -
      parseInt(amounts.withdrawal_large);
    expect(parseInt(finalBalance) - parseInt(initialBalance)).toBe(expectedChange);
  });
});
