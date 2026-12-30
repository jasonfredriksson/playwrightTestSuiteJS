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
  get firstNameInput() { return this.healablePage.getByPlaceholder('First Name'); }
  get lastNameInput() { return this.healablePage.getByPlaceholder('Last Name'); }
  get postCodeInput() { return this.healablePage.getByPlaceholder('Post Code'); }

  // .first()/.nth() chains not available on HealableLocator — plain Locators for these
  get addCustomerButton(): Locator { return this.page.getByRole('button', { name: 'Add Customer' }).first(); }
  get addCustomerSubmitButton(): Locator { return this.page.getByRole('button', { name: 'Add Customer' }).nth(1); }

  customerRow(firstName: string, lastName: string): Locator {
    return this.page.locator(`tbody tr:has-text('${firstName}'):has-text('${lastName}')`).last();
  }

  customerRowFull(firstName: string, lastName: string, postcode: string): Locator {
    return this.page.locator(`tbody tr:has-text('${firstName}'):has-text('${lastName}'):has-text('${postcode}')`);
  }

  async waitForCustomerTable() {
    await this.page.locator('table').waitFor({ state: 'visible' });
    await this.page.locator('tbody tr').first().waitFor({ state: 'visible' });
  }

  private async acceptNextDialog() {
    const dialog = await this.page.waitForEvent('dialog');
    await dialog.accept();
  }

  // Actions
  async clickAddCustomer() {
    await this.addCustomerButton.click();
    await (await this.firstNameInput.resolved()).waitFor({ state: 'visible' });
  }

  async clickOpenAccount() {
    await this.openAccountButton.click();
    await (await this.customerSelectDropdown.resolved()).waitFor({ state: 'visible' });
  }

  async clickCustomers() {
    await this.customersButton.click();
    await this.waitForCustomerTable();
  }

  async fillFirstName(value: string) { await this.firstNameInput.fill(value); }
  async fillLastName(value: string) { await this.lastNameInput.fill(value); }
  async fillPostCode(value: string) { await this.postCodeInput.fill(value); }

  async submitAddCustomerForm() {
    const dialogAccepted = this.acceptNextDialog();
    await this.addCustomerSubmitButton.click();
    await dialogAccepted;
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
    const dialogAccepted = this.acceptNextDialog();
    await this.processButton.click();
    await dialogAccepted;
  }

  async deleteCustomer(firstName: string, lastName: string, postcode: string) {
    await this.customerRowFull(firstName, lastName, postcode).locator("button:has-text('Delete')").click();
  }

  async searchCustomer(name: string) {
    await this.searchInput.fill(name);
  }

  // The Banking Project renders column headers as td cells inside the first row.
  get customerHeaderRow(): Locator { return this.page.getByRole('table').getByRole('row').first(); }
  async customerRowCount(): Promise<number> { return this.page.locator('tbody tr').count(); }

}
