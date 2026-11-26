import { Page, Locator } from '@playwright/test';

export class LeavePage {
    readonly page: Page;

    // 1. Navigation & Heading Locators (public readonly for test assertions)
    readonly leaveMenuLink: Locator;
    readonly leaveHeading: Locator;
    readonly assignLeaveTab: Locator;
    readonly assignLeaveHeading: Locator;
    readonly leaveListTab: Locator;
    readonly leaveListHeading: Locator;

    // 2. Action & Feedback Locators
    readonly assignBtn: Locator;
    readonly searchBtn: Locator;
    readonly confirmModalBtn: Locator;
    readonly toastMessage: Locator;

    // 3. Form & Dropdown Locators
    readonly employeeNameInput: Locator;
    readonly leaveTypeDropdown: Locator;
    readonly fromDateInput: Locator;
    readonly toDateInput: Locator;

    // 4. Dynamic Parameterized Locators
    readonly leaveTypeOption: (optionText: string) => Locator;
    readonly autocompleteOption: (fullName: string) => Locator;
    readonly leaveRowByEmployee: (fullName: string) => Locator;

    constructor(page: Page) {
        this.page = page;

        // Navigation & Headings
        this.leaveMenuLink = page.getByRole('link', { name: 'Leave' });
        this.leaveHeading = page.getByRole('heading', { name: 'Leave', exact: true });
        this.assignLeaveTab = page.getByRole('link', { name: 'Assign Leave' });
        this.assignLeaveHeading = page.getByRole('heading', { name: 'Assign Leave' });
        this.leaveListTab = page.getByRole('link', { name: 'Leave List' });
        this.leaveListHeading = page.getByRole('heading', { name: 'Leave List' });

        // Buttons & Feedback
        this.assignBtn = page.getByRole('button', { name: 'Assign' });
        this.searchBtn = page.getByRole('button', { name: 'Search' });
        this.confirmModalBtn = page.getByRole('dialog').getByRole('button', { name: 'Ok' });
        this.toastMessage = page.locator('.oxd-toast-content-text');

        // Form & Dropdowns
        this.employeeNameInput = page.getByPlaceholder('Type for hints...');
        this.leaveTypeDropdown = this.inputGroupByLabel('Leave Type').locator('.oxd-select-text');
        this.fromDateInput = this.inputGroupByLabel('From Date').locator('input');
        this.toDateInput = this.inputGroupByLabel('To Date').locator('input');

        // Dynamic Parameterized Locators
        this.leaveTypeOption = (optionText: string) =>
            page.getByRole('option', { name: optionText, exact: true });
        this.autocompleteOption = (fullName: string) =>
            page.getByRole('option', { name: fullName }).first();
        this.leaveRowByEmployee = (fullName: string) =>
            page.locator('.oxd-table-row', { hasText: fullName }).first();
    }

    private inputGroupByLabel(labelText: string): Locator {
        return this.page.locator('.oxd-input-group', {
            has: this.page.locator('label', { hasText: new RegExp(`^${labelText}$`) }),
        });
    }

    private async selectEmployeeFromAutocomplete(empFullName: string): Promise<void> {
        const firstName = empFullName.split(' ')[0];
        await this.employeeNameInput.fill(firstName);

        const suggestion = this.autocompleteOption(empFullName);
        await suggestion.waitFor({ state: 'visible', timeout: 10000 });
        await suggestion.click();
    }

    async navigateToLeave(): Promise<void> {
        await this.leaveMenuLink.click();
    }

    async openAssignLeaveTab(): Promise<void> {
        await this.assignLeaveTab.click();
    }

    async assignLeaveToEmployee(
        empFullName: string,
        leaveType: string,
        dateYyyyDdMm: string
    ): Promise<void> {
        await this.selectEmployeeFromAutocomplete(empFullName);

        await this.leaveTypeDropdown.click();
        await this.leaveTypeOption(leaveType).click();

        // Fill From Date (OrangeHRM auto-copies to To Date on blur)
        await this.fromDateInput.fill(dateYyyyDdMm);
        await this.page.keyboard.press('Tab');

        // Overwrite To Date cleanly to prevent duplicate concatenation
        await this.toDateInput.click();
        await this.page.keyboard.press('Control+A');
        await this.page.keyboard.press('Backspace');
        await this.toDateInput.fill(dateYyyyDdMm);
        await this.page.keyboard.press('Tab');

        await this.assignBtn.click();

        // Wait up to 10s for the "Confirm Leave Assignment" modal when leave balance is 0.00
        const modalAppeared = await this.confirmModalBtn
            .waitFor({ state: 'visible', timeout: 10000 })
            .then(() => true)
            .catch(() => false);

        if (modalAppeared) {
            await this.confirmModalBtn.click();
        }
    }
}
