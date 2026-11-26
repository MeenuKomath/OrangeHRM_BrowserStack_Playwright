import { Page, Locator } from '@playwright/test';

export class HomePage {
  readonly page: Page;

  // 1. Login Form Locators (public readonly for test assertions)
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginBtn: Locator;

  // 2. Post-Login Dashboard Locators
  readonly dashboardHeading: Locator;

  constructor(page: Page) {
    this.page = page;

    // Login Form Locators
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.loginBtn = page.getByRole('button', { name: 'Login' });

    // Dashboard Locators
    this.dashboardHeading = page.getByRole('heading', { name: 'Dashboard' });
  }

    async navigateToLogin(): Promise<void> {

    await this.page.goto('/web/index.php/auth/login');
  }

    async navigateToDashboard(): Promise<void> {

    await this.page.goto('/web/index.php/dashboard/index');
  }

    async login(username: string, password: string): Promise<void> {

    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginBtn.click();
  }
}
