import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { PimPage } from '../pages/PimPage';
import { AdminPage } from '../pages/AdminPage';
import { LeavePage } from '../pages/LeavePage';

type OrangeHrmFixtures = {
    homePage: HomePage;
    pimPage: PimPage;
    adminPage: AdminPage;
    leavePage: LeavePage;
};

export const test = base.extend<OrangeHrmFixtures>({
    homePage: async ({ page }, use) => {
        await use(new HomePage(page));
    },
    pimPage: async ({ page }, use) => {
        await use(new PimPage(page));
    },
    adminPage: async ({ page }, use) => {
        await use(new AdminPage(page));
    },
    leavePage: async ({ page }, use) => {
        await use(new LeavePage(page));
    },
});

export { expect } from '@playwright/test';
