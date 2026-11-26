import { test as setup, expect } from '../fixtures/pomFixtures';

const authFile = '.auth/admin.json';

// Force an empty session so OrangeHRM never redirects away from /auth/login
setup.use({ storageState: { cookies: [], origins: [] } });

setup('authenticate as Admin', async ({ page, homePage }) => {
    await homePage.navigateToLogin();
    await expect(homePage.usernameInput).toBeVisible({ timeout: 20000 });
    await homePage.login(process.env.ADMIN_USERNAME || 'Admin',process.env.ADMIN_PASSWORD || 'admin123');
    await expect(homePage.dashboardHeading).toBeVisible({ timeout: 20000 });
    await page.context().storageState({ path: authFile });
});
