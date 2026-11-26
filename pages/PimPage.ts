import { Page, Locator } from '@playwright/test';

export class PimPage {
    readonly page: Page;

    // 1. Navigation & Heading Locators (public readonly for test assertions)
    readonly pimMenuLink: Locator;
    readonly pimHeading: Locator;
    readonly addEmployeeHeading: Locator;

    // 2. Action & Feedback Locators
    readonly addEmployeeBtn: Locator;
    readonly saveBtn: Locator;
    readonly searchBtn: Locator;
    readonly confirmDeleteBtn: Locator;
    readonly toastMessage: Locator;

    // 3. Form & Search Input Locators
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly employeeIdInput: Locator;
    readonly searchNameInput: Locator;

    // 4. Dynamic Parameterized Locators
    readonly employeeRowById: (empId: string) => Locator;
    readonly deleteIconInRow: (empId: string) => Locator;

    constructor(page: Page) {
        this.page = page;

        // Navigation & Headings
        this.pimMenuLink = page.getByRole('link', { name: 'PIM' });
        this.pimHeading = page.getByRole('heading', { name: 'PIM' });
        this.addEmployeeHeading = page.getByRole('heading', { name: 'Add Employee' });

        // Buttons & Feedback
        this.addEmployeeBtn = page.getByRole('button', { name: 'Add' });
        this.saveBtn = page.getByRole('button', { name: 'Save' });
        this.searchBtn = page.getByRole('button', { name: 'Search' });
        this.confirmDeleteBtn = page.getByRole('button', { name: 'Yes, Delete' });
        this.toastMessage = page.locator('.oxd-toast-content-text');

        // Form & Search Inputs
        this.firstNameInput = page.getByPlaceholder('First Name');
        this.lastNameInput = page.getByPlaceholder('Last Name');
        this.employeeIdInput = this.inputGroupByLabel('Employee Id').locator('input');
        this.searchNameInput = this.inputGroupByLabel('Employee Name').locator('input');

        // Dynamic Parameterized Locators
        this.employeeRowById = (empId: string) =>
            page.locator('.oxd-table-row', { hasText: empId });
        this.deleteIconInRow = (empId: string) =>
            this.employeeRowById(empId).locator('button:has(.bi-trash)');
    }

    private inputGroupByLabel(labelText: string): Locator {
        return this.page.locator('.oxd-input-group', {
            has: this.page.locator('label', { hasText: new RegExp(`^${labelText}$`) }),
        });
    }

    async navigateToPim(): Promise<void> {
        await this.pimMenuLink.click();
    }

    async openAddEmployeeForm(): Promise<void> {
        await this.addEmployeeBtn.click();
    }

    async onboardEmployee(firstName: string, lastName: string, empId: string): Promise<void> {
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.employeeIdInput.fill(empId);
        await this.saveBtn.click();
    }

    async searchEmployeeById(empId: string): Promise<void> {
        await this.employeeIdInput.fill(empId);
        await this.searchBtn.click();
    }

    async deleteEmployeeById(empId: string): Promise<void> {
        await this.deleteIconInRow(empId).click();
        await this.confirmDeleteBtn.click();
    }
}
