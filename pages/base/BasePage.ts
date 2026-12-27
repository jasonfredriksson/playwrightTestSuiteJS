import 'dotenv/config';
import { Page } from '@playwright/test';
import { HealablePage } from 'playwright-self-healing';

export class BasePage {
  protected readonly healablePage: HealablePage;
  protected readonly page: Page;
  protected readonly baseUrl: string;

  constructor(healablePage: HealablePage) {
    this.healablePage = healablePage;
    this.page = healablePage.page;
    this.baseUrl = process.env.BASE_URL ?? 'https://www.globalsqa.com/angularJs-protractor/BankingProject/#/';
  }

  protected async navigateTo(path = '') {
    await this.healablePage.goto(`${this.baseUrl}${path}`, { waitUntil: 'domcontentloaded' });
    await this.page.locator('button').first().waitFor({ state: 'visible' });
  }

  // Interactive — healing active, used by action methods
  get homeButton() { return this.healablePage.getByRole('button', { name: 'Home' }); }
  get logoutButton() { return this.healablePage.getByRole('button', { name: 'Logout' }); }

  async clickHome() {
    await this.homeButton.click();
    await this.page.waitForURL('**/login');
  }

  async clickLogout() {
    await this.logoutButton.click();
    await this.page.waitForURL('**/login');
  }
}
