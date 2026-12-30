import { Locator } from '@playwright/test';
import { HealablePage } from 'playwright-self-healing';
import { BasePage } from '../base/BasePage';

export class CustomerPage extends BasePage {
  constructor(healablePage: HealablePage) { super(healablePage); }

  // Interactive — healing active, actions reference these getters
  get userSelectDropdown() { return this.healablePage.locator('#userSelect'); }
  get loginButton() { return this.healablePage.getByRole('button', { name: 'Login' }); }
  get depositButton() { return this.healablePage.locator("button.btn-lg.tab:has-text('Deposit')"); }
  get depositConfirmButton() { return this.healablePage.locator("form[ng-submit='deposit()'] button[type='submit']"); }
  get withdrawalButton() { return this.healablePage.getByRole('button', { name: 'Withdrawl' }); }
  get amountInput() { return this.healablePage.getByPlaceholder('amount'); }
  get transactionsButton() { return this.healablePage.getByRole('button', { name: 'Transactions' }); }
  get resetButton() { return this.healablePage.getByRole('button', { name: 'Reset' }); }

  // Read-only — plain Locators for expect() and waitFor()
  // Also: .nth()/.first() not available on HealableLocator
  get welcomeMessage(): Locator { return this.page.locator('span.fontBig'); }
  get accountNumber(): Locator { return this.page.locator('strong.ng-binding').first(); }
  get balance(): Locator { return this.page.locator('strong.ng-binding').nth(1); }
  get currency(): Locator { return this.page.locator('strong.ng-binding').nth(2); }
  get successMessage(): Locator { return this.page.locator("span[ng-show='message']"); }
  get accountSelectDropdown(): Locator { return this.page.locator('#accountSelect'); }
  get accountOptions(): Locator { return this.page.locator('#accountSelect option'); }

  // Actions
  async selectUser(name: string) {
    await this.userSelectDropdown.selectOption({ label: name });
  }

  async clickLogin() {
    await this.loginButton.click();
    await this.page.waitForURL('**/account');
  }

  async clickDeposit() {
    await this.depositButton.click();
    await this.page.getByText('Amount to be Deposited :').waitFor({ state: 'visible' });
  }

  async fillDepositAmount(amount: string) {
    await this.amountInput.fill(amount);
  }

  async confirmDeposit() {
    await this.depositConfirmButton.click();
  }

  async clickWithdrawal() {
    await this.withdrawalButton.click();
    await this.page.getByText('Amount to be Withdrawn :').waitFor({ state: 'visible' });
  }

  async fillWithdrawalAmount(amount: string) {
    await this.amountInput.fill('');
    await this.amountInput.fill(amount);
  }

  async confirmWithdrawal() {
    // .last() not on HealableLocator — plain page locator required
    await this.page.getByRole('button', { name: 'Withdraw', exact: false }).last().click();
  }

  async getBalanceText(): Promise<string> {
    return (await this.balance.textContent()) ?? '0';
  }

  async waitForTransactionMessage() {
    await this.successMessage.waitFor({ state: 'visible' });
  }

  async clickTransactions() {
    await this.transactionsButton.click();
    await this.page.waitForURL('**/listTx');
  }

  async clickReset() {
    await this.resetButton.click();
    await this.page.locator('table').waitFor({ state: 'visible' });
  }

  // Read-only transaction table targets. The demo table has no roles beyond table/row, and cells are plain td elements.
  get transactionsTable(): Locator { return this.page.getByRole('table'); }
  get transactionHeaderRow(): Locator { return this.page.getByRole('table').getByRole('row').first(); }
  get creditOrDebitCell(): Locator { return this.page.getByRole('cell').filter({ hasText: /^(Credit|Debit)$/ }).first(); }
  async transactionRowCount(): Promise<number> { return this.page.locator('tbody tr').count(); }

}
