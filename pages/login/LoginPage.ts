import { HealablePage } from 'playwright-self-healing';
import { BasePage } from '../base/BasePage';

export class LoginPage extends BasePage {
  constructor(healablePage: HealablePage) { super(healablePage); }

  // Interactive — healing active, used by action methods and test assertions via .resolved()
  get customerLoginButton() { return this.healablePage.getByRole('button', { name: 'Customer Login' }); }
  get bankManagerLoginButton() { return this.healablePage.getByRole('button', { name: 'Bank Manager Login' }); }

  async navigate() { await this.navigateTo(); }

  async clickCustomerLogin() {
    await this.customerLoginButton.click();
    await this.page.waitForURL('**/customer');
  }

  async clickBankManagerLogin() {
    await this.bankManagerLoginButton.click();
    await this.page.waitForURL('**/manager');
  }
}
