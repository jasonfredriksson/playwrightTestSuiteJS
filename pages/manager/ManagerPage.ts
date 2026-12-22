import { Locator } from '@playwright/test';
import { HealablePage } from 'playwright-self-healing';
import { BasePage } from '../base/BasePage';
import { ManagerCustomer } from '../../types/test-data.types';

export class ManagerPage extends BasePage {
  constructor(healablePage: HealablePage) { super(healablePage); }

  // Interactive — healing active, actions reference these getters
  // Tests asserting on these use: await expect(await page.button.resolved()).toBeVisible()
  get openAccountButton() { return this.healablePage.getByRole('button', { name: 'Open Account' }); }
  get customersButton() { return this.healablePage.getByRole('button', { name: 'Customers' }); }
  get processButton() { return this.healablePage.getByRole('button', { name: 'Process' }); }
  get customerSelectDropdown() { return this.healablePage.locator('#userSelect'); }
  get currencySelectDropdown() { return this.healablePage.locator('#currency'); }
  get searchInput() { return this.healablePage.locator('[placeholder="Search Customer"]'); }

  // .first()/.nth() chains not available on HealableLocator — plain Locators for these
  get addCustomerButton(): Locator { return this.page.getByRole('button', { name: 'Add Customer' }).first(); }
  get addCustomerSubmitButton(): Locator { return this.page.getByRole('button', { name: 'Add Customer' }).nth(1); }
  get firstNameInput(): Locator { return this.page.getByPlaceholder('First Name'); }
  get lastNameInput(): Locator { return this.page.getByPlaceholder('Last Name'); }
  get postCodeInput(): Locator { return this.page.getByPlaceholder('Post Code'); }

  customerRow(firstName: string, lastName: string): Locator {
    return this.page.locator(`tbody tr:has-text('${firstName}'):has-text('${lastName}')`).last();
  }

  customerRowFull(firstName: string, lastName: string, postcode: string): Locator {
    return this.page.locator(`tbody tr:has-text('${firstName}'):has-text('${lastName}'):has-text('${postcode}')`);
  }

  // Actions
  async clickAddCustomer() {
    await this.addCustomerButton.click();
  }

  async clickOpenAccount() {
    await this.openAccountButton.click();
  }

  async clickCustomers() {
    await this.customersButton.click();
  }

  async fillFirstName(value: string) { await this.firstNameInput.fill(value); }
  async fillLastName(value: string) { await this.lastNameInput.fill(value); }
  async fillPostCode(value: string) { await this.postCodeInput.fill(value); }

  async submitAddCustomerForm() {
    this.page.once('dialog', (d) => d.accept());
    await this.addCustomerSubmitButton.click();
  }

  async addCustomer(customer: ManagerCustomer) {
    await this.clickAddCustomer();
    await this.fillFirstName(customer.first_name);
    await this.fillLastName(customer.last_name);
    await this.fillPostCode(customer.postcode);
    await this.submitAddCustomerForm();
  }

  async openAccount(customer: ManagerCustomer, currency: string) {
    await this.clickOpenAccount();
    await this.customerSelectDropdown.selectOption({ label: `${customer.first_name} ${customer.last_name}` });
    await this.currencySelectDropdown.selectOption({ label: currency });
    this.page.once('dialog', (d) => d.accept());
    await this.processButton.click();
  }

  async deleteCustomer(firstName: string, lastName: string, postcode: string) {
    await this.customerRowFull(firstName, lastName, postcode).locator("button:has-text('Delete')").click();
  }

  async searchCustomer(name: string) {
    await this.searchInput.fill(name);
  }
}
