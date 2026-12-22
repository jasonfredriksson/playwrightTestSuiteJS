import { test, expect } from './fixtures';
import { LoginPage } from '../pages/login/LoginPage';
import { CustomerPage } from '../pages/customer/CustomerPage';

test.describe('Negative Scenarios', () => {
  test('withdrawal exceeds balance (overdraft)', async ({ healablePage, testData }) => {
    const loginPage = new LoginPage(healablePage);
    const customerPage = new CustomerPage(healablePage);
    const customerName = testData.customers.hermoine_granger;

    await test.step('Login', async () => {
      await loginPage.navigate();
      await loginPage.clickCustomerLogin();
      await customerPage.selectUser(customerName);
      await customerPage.clickLogin();
    });

    const currentBalance = parseInt(await customerPage.getBalanceText());
    const overdraftAmount = String(currentBalance + 10000);

    await test.step(`Attempt withdrawal of ${overdraftAmount} (exceeds balance)`, async () => {
      await customerPage.clickWithdrawal();
      await customerPage.fillWithdrawalAmount(overdraftAmount);
      await customerPage.confirmWithdrawal();
    });

    await customerPage.successMessage.waitFor({ state: 'visible', timeout: 5000 });
    const messageText = (await customerPage.successMessage.textContent()) ?? '';
    expect(messageText.toLowerCase()).toMatch(/fail|insufficient/);
  });

  test('deposit with empty amount', async ({ healablePage, testData }) => {
    const loginPage = new LoginPage(healablePage);
    const customerPage = new CustomerPage(healablePage);
    const customerName = testData.customers.harry_potter;

    await test.step('Login', async () => {
      await loginPage.navigate();
      await loginPage.clickCustomerLogin();
      await customerPage.selectUser(customerName);
      await customerPage.clickLogin();
    });
    await test.step('Attempt deposit with empty amount', async () => {
      await customerPage.clickDeposit();
      await customerPage.confirmDeposit();
    });

    expect(healablePage.page.url()).toContain('#/account');
  });

  test('withdrawal with zero amount', async ({ healablePage, testData }) => {
    const loginPage = new LoginPage(healablePage);
    const customerPage = new CustomerPage(healablePage);
    const customerName = testData.customers.ron_weasly;

    await test.step('Login', async () => {
      await loginPage.navigate();
      await loginPage.clickCustomerLogin();
      await customerPage.selectUser(customerName);
      await customerPage.clickLogin();
    });

    const initialBalance = parseInt(await customerPage.getBalanceText());

    await test.step('Attempt withdrawal of 0', async () => {
      await customerPage.clickWithdrawal();
      await customerPage.fillWithdrawalAmount('0');
      await customerPage.confirmWithdrawal();
    });

    await healablePage.page.waitForTimeout(1000);
    expect(parseInt(await customerPage.getBalanceText())).toBe(initialBalance);
  });

  test('deposit with negative amount', async ({ healablePage, testData }) => {
    const loginPage = new LoginPage(healablePage);
    const customerPage = new CustomerPage(healablePage);
    const customerName = testData.customers.harry_potter;

    await test.step('Login', async () => {
      await loginPage.navigate();
      await loginPage.clickCustomerLogin();
      await customerPage.selectUser(customerName);
      await customerPage.clickLogin();
    });

    const initialBalance = parseInt(await customerPage.getBalanceText());

    await test.step('Attempt deposit of -1000', async () => {
      await customerPage.clickDeposit();
      await customerPage.fillDepositAmount('-1000');
      await customerPage.confirmDeposit();
    });

    await healablePage.page.waitForTimeout(1000);
    expect(parseInt(await customerPage.getBalanceText())).toBe(initialBalance);
  });

  test('deposit with invalid characters (HTML5 input validation)', async ({ healablePage, testData }) => {
    const loginPage = new LoginPage(healablePage);
    const customerPage = new CustomerPage(healablePage);
    const customerName = testData.customers.hermoine_granger;

    await test.step('Login', async () => {
      await loginPage.navigate();
      await loginPage.clickCustomerLogin();
      await customerPage.selectUser(customerName);
      await customerPage.clickLogin();
    });
    await test.step('Open Deposit tab', () => customerPage.clickDeposit());

    expect(await customerPage.amountInput.getAttribute('type')).toBe('number');
  });

  test('very large deposit boundary', async ({ healablePage, testData }) => {
    const loginPage = new LoginPage(healablePage);
    const customerPage = new CustomerPage(healablePage);
    const customerName = testData.customers.ron_weasly;

    await test.step('Login', async () => {
      await loginPage.navigate();
      await loginPage.clickCustomerLogin();
      await customerPage.selectUser(customerName);
      await customerPage.clickLogin();
    });

    const initialBalance = parseInt(await customerPage.getBalanceText());
    const largeAmount = '999999999';

    await test.step(`Attempt deposit of ${largeAmount}`, async () => {
      await customerPage.clickDeposit();
      await customerPage.fillDepositAmount(largeAmount);
      await customerPage.confirmDeposit();
    });

    await healablePage.page.waitForTimeout(2000);

    const finalBalance = parseInt(await customerPage.getBalanceText());
    if (finalBalance > initialBalance) {
      expect(finalBalance).toBe(initialBalance + parseInt(largeAmount));
    } else {
      expect(finalBalance).toBe(initialBalance);
    }
  });
});
