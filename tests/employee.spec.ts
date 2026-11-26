import { test, expect } from '../fixtures/pomFixtures';
import { readTestData, EmployeeRecord, LeaveRecord } from '../utils/dataReader';
import { Logger } from '../utils/logger';

const employeeRows = readTestData<EmployeeRecord>('employeeData.xlsx', 'EmployeeData');
const leaveRows = readTestData<LeaveRecord>('leaveData.csv');

Logger.info(`Loaded ${employeeRows.length} employee record(s) from Excel and ${leaveRows.length} leave record(s) from CSV.`);

function formatLeaveDate(rawDate?: string | number, offsetDays = 0): string {
    let targetDate = new Date();

    if (rawDate === undefined || rawDate === null || String(rawDate).trim() === '') {
        targetDate.setDate(targetDate.getDate() + offsetDays);
    } else {
        const str = String(rawDate).trim();

        if (/^\d+(\.\d+)?$/.test(str)) {
            const serial = Math.floor(Number(str));
            targetDate = new Date((serial - 25569) * 86400 * 1000);
        } else if (/^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}$/.test(str)) {
            const [dd, mm, rawYear] = str.split(/[-/]/);
            const yyyy = Number(rawYear.length === 2 ? `20${rawYear}` : rawYear);
            targetDate = new Date(yyyy, Number(mm) - 1, Number(dd));
        }
    }

    // Ensure the selected date is a working weekday (Mon–Fri)
    const dayOfWeek = targetDate.getDay();
    if (dayOfWeek === 6) {
        Logger.warn(`Parsed leave date falls on Saturday; shifting to Monday.`);
        targetDate.setDate(targetDate.getDate() + 2);
    } else if (dayOfWeek === 0) {
        Logger.warn(`Parsed leave date falls on Sunday; shifting to Monday.`);
        targetDate.setDate(targetDate.getDate() + 1);
    }

    const yyyy = targetDate.getFullYear();
    const dd = String(targetDate.getDate()).padStart(2, '0');
    const mm = String(targetDate.getMonth() + 1).padStart(2, '0');
    return `${yyyy}-${dd}-${mm}`;
}

test.describe('OrangeHRM Data-Driven Employee Lifecycle (Excel + CSV)', () => {

    test.beforeEach(async ({ page, homePage }) => {

        Logger.info('Navigating to OrangeHRM Dashboard...');
        await homePage.navigateToDashboard();

        if (page.url().includes('/auth/login')) {

            Logger.warn('No active session detected on remote worker; logging in via UI...');
            await expect(homePage.usernameInput).toBeVisible({ timeout: 20000 });
            await homePage.login(process.env.ADMIN_USERNAME || 'Admin',process.env.ADMIN_PASSWORD || 'admin123');
        }

        await expect(homePage.dashboardHeading).toBeVisible({ timeout: 20000 });
        Logger.info('Dashboard verified and ready.');
    });


    employeeRows.forEach((emp, index) => {

        const leave = leaveRows[index] || leaveRows[0];

        test(`Lifecycle [${index + 1}]: ${emp.FirstName} (${emp.UserRole}) - ${leave.LeaveType}`,
            async ({ pimPage, adminPage, leavePage, }) => {

            const uniqueId = `${Math.floor(10000 + Math.random() * 90000)}`;
            const lastName = `${emp.LastName}${uniqueId}`;
            const fullName = `${emp.FirstName} ${lastName}`;
            const username = `${emp.UserName}_${uniqueId}`;
            const leaveDate = formatLeaveDate(leave.LeaveDate, index);

                Logger.info(`Starting Lifecycle [${index + 1}] -> Employee: "${emp.FirstName} ${emp.LastName}" | ID: ${uniqueId} | Role: ${emp.UserRole} | Username: ${username} | Leave: "${leave.LeaveType}" on ${leaveDate}`);

                await test.step('1. PIM Module: Onboard employee from Excel data', async () => {

                Logger.step('1. PIM Module: Employee Onboarding');
                await pimPage.navigateToPim();
                await expect(pimPage.pimHeading).toBeVisible();
                await pimPage.openAddEmployeeForm();
                await expect(pimPage.addEmployeeHeading).toBeVisible();
                await pimPage.onboardEmployee(emp.FirstName, lastName, uniqueId);
                await expect( pimPage.toastMessage.filter({ hasText: 'Successfully Saved' }) ).toBeVisible({ timeout: 10000 });
                Logger.info(`Employee "${emp.FirstName} ${emp.LastName}" (ID: ${uniqueId}) onboarded successfully.`);
            });

                await test.step('2. Admin Module: Assign RBAC role & verify user', async () => {

                Logger.step('2. Admin Module: RBAC User Creation');
                await adminPage.navigateToAdmin();
                await expect(adminPage.adminHeading).toBeVisible();
                await adminPage.openAddUserForm();
                await expect(adminPage.addUserHeading).toBeVisible();
                await adminPage.createSystemUser(emp.UserRole, fullName, username, emp.Password);
                await expect( adminPage.toastMessage.filter({ hasText: 'Successfully Saved' }) ).toBeVisible({ timeout: 10000 });
                await expect(adminPage.adminHeading).toBeVisible({ timeout: 10000 });
                await adminPage.searchSystemUser(username);
                await expect(adminPage.userRowByUsername(username)).toBeVisible();
                await expect(adminPage.userRowByUsername(username)).toContainText(emp.UserRole);
                Logger.info(`Verified system user "${username}" with role "${emp.UserRole}" in Admin table.`);
            });

                await test.step('3. Leave Module: Assign leave from CSV data', async () => {

                Logger.step('3. Leave Module: Leave Assignment');
                await leavePage.navigateToLeave();
                await expect(leavePage.leaveHeading).toBeVisible();
                await leavePage.openAssignLeaveTab();
                await expect(leavePage.assignLeaveHeading).toBeVisible();
                await leavePage.assignLeaveToEmployee(fullName, leave.LeaveType, leaveDate);
                await expect( leavePage.toastMessage.filter({ hasText: 'Successfully Saved' })).toBeVisible({ timeout: 10000 });
                Logger.info(`Assigned "${leave.LeaveType}" to "${fullName}" for date ${leaveDate}.`);
            });

                await test.step('4. Cleanup: Delete system user & employee record', async () => {

                Logger.step('4. Cleanup: Teardown Test Data');
                await adminPage.navigateToAdmin();
                await expect(adminPage.adminHeading).toBeVisible();
                await adminPage.searchSystemUser(username);
                await expect(adminPage.userRowByUsername(username)).toBeVisible();
                await adminPage.deleteSystemUser(username);
                await expect(adminPage.toastMessage.filter({ hasText: 'Successfully Deleted' })).toBeVisible({ timeout: 10000 });
                Logger.info(`Deleted system user "${username}".`);
                await pimPage.navigateToPim();
                await expect(pimPage.pimHeading).toBeVisible();
                await pimPage.searchEmployeeById(uniqueId);
                await expect(pimPage.employeeRowById(uniqueId)).toBeVisible();
                await pimPage.deleteEmployeeById(uniqueId);
                await expect(pimPage.toastMessage.filter({ hasText: 'Successfully Deleted' })).toBeVisible({ timeout: 10000 });
                Logger.info(`Deleted employee record "${fullName}" (ID: ${uniqueId}). Cleanup complete.`);
            });
        });
    });
});
