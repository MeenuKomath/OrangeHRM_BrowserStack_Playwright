import { Page, Locator } from '@playwright/test';

export type SystemUserRole = 'Admin' | 'ESS';
export type SystemUserStatus = 'Enabled' | 'Disabled';

export class AdminPage {
    readonly page: Page;

    // 1. Navigation & Heading Locators (public readonly for test assertions)
    readonly adminMenuLink: Locator;
    readonly adminHeading: Locator;
    readonly addUserHeading: Locator;

    // 2. Action & Feedback Locators
    readonly addBtn: Locator;
    readonly searchBtn: Locator;
    readonly saveBtn: Locator;
    readonly confirmDeleteBtn: Locator;
    readonly toastMessage: Locator;

    // 3. Form & Dropdown Locators
    readonly userRoleDropdown: Locator;
    readonly statusDropdown: Locator;
    readonly employeeNameInput: Locator;
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly confirmPasswordInput: Locator;

    // 4. Dynamic Parameterized Locators
    readonly dropdownOption: (optionText: string) => Locator;
    readonly autocompleteOption: (fullName: string) => Locator;
    readonly userRowByUsername: (username: string) => Locator;
    readonly deleteIconInRow: (username: string) => Locator;

    constructor(page: Page) {
        this.page = page;

        // Navigation & Headings
        this.adminMenuLink = page.getByRole('link', { name: 'Admin' });
        this.adminHeading = page.getByRole('heading', { name: 'System Users' });
        this.addUserHeading = page.getByRole('heading', { name: 'Add User' });

        // Buttons & Feedback
        this.addBtn = page.getByRole('button', { name: 'Add' });
        this.searchBtn = page.getByRole('button', { name: 'Search' });
        this.saveBtn = page.getByRole('button', { name: 'Save' });
        this.confirmDeleteBtn = page.getByRole('button', { name: 'Yes, Delete' });
        this.toastMessage = page.locator('.oxd-toast-content-text');

        // Form & Dropdowns
        this.userRoleDropdown = this.inputGroupByLabel('User Role').locator('.oxd-select-text');
        this.statusDropdown = this.inputGroupByLabel('Status').locator('.oxd-select-text');
        this.employeeNameInput = page.getByPlaceholder('Type for hints...');
        this.usernameInput = this.inputGroupByLabel('Username').locator('input');
        this.passwordInput = this.inputGroupByLabel('Password').locator('input');
        this.confirmPasswordInput = this.inputGroupByLabel('Confirm Password').locator('input');

        // Dynamic Parameterized Locators
        this.dropdownOption = (optionText: string) => page.getByRole('option', { name: optionText, exact: true });
        this.autocompleteOption = (fullName: string) => page.getByRole('option', { name: fullName }).first();
        this.userRowByUsername = (username: string) => page.locator('.oxd-table-row', { hasText: username });
        this.deleteIconInRow = (username: string) =>this.userRowByUsername(username).locator('button:has(.bi-trash)');
    }

    private inputGroupByLabel(labelText: string): Locator {
        return this.page.locator('.oxd-input-group', {
            has: this.page.locator('label', { hasText: new RegExp(`^${labelText}$`) }),
        });
    }

    private async selectDropdownOption(dropdown: Locator, optionText: string): Promise<void> {

        await dropdown.click();
        await this.dropdownOption(optionText).click();
    }

    private async selectEmployeeFromAutocomplete(empFullName: string): Promise<void> {

        const firstName = empFullName.split(' ')[0];
        await this.employeeNameInput.fill(firstName);
        const suggestion = this.autocompleteOption(empFullName);
        await suggestion.waitFor({ state: 'visible', timeout: 10000 });
        await suggestion.click();
    }

    async navigateToAdmin(): Promise<void> {
        await this.adminMenuLink.click();
    }

    async openAddUserForm(): Promise<void> {
        await this.addBtn.click();
    }

    async createSystemUser( role:SystemUserRole,empFullName: string,username: string,password: string,status: SystemUserStatus = 'Enabled'): Promise<void> {

        await this.selectDropdownOption(this.userRoleDropdown, role);
        await this.selectEmployeeFromAutocomplete(empFullName);
        await this.selectDropdownOption(this.statusDropdown, status);
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.confirmPasswordInput.fill(password);
        await this.saveBtn.click();
    }

    async searchSystemUser(username: string): Promise<void> {

        await this.usernameInput.fill(username);
        await this.searchBtn.click();
    }

    async deleteSystemUser(username: string): Promise<void> {

        await this.deleteIconInRow(username).click();
        await this.confirmDeleteBtn.click();
    }
}
