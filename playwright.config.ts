import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Load local .env variables (falls back cleanly to GitHub Secrets in CI)
dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

export default defineConfig({
    testDir: './tests',

    // Run all tests across files and data-driven rows in parallel
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,

    // 4 parallel workers in CI (matches BrowserStack parallel slots); auto-detect CPU cores locally
    workers: process.env.CI ? 4 : undefined,

    // Global timeouts tuned for parallel cloud execution on OrangeHRM
    timeout: 60000,
    expect: {
        timeout: 10000,
    },

    // GitHub annotations + HTML report in CI; clean list + HTML report locally
    reporter: process.env.CI
        ? [['github'], ['html', { open: 'never' }]]
        : [['list'], ['html', { open: 'on-failure' }]],

    use: {
        baseURL: process.env.BASE_URL || 'https://opensource-demo.orangehrmlive.com/',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: 'on',
        actionTimeout: 15000,
        navigationTimeout: 45000,
    },

    projects: [
        // 1. Runs once before parallel workers start to generate .auth/admin.json
        {
            name: 'setup',
            testMatch: /.*\.setup\.spec\.ts/,
        },

        // 2. Executes all data-driven tests in parallel using the shared Admin session
        {
            name: 'chromium',
            testIgnore: /.*\.setup\.spec\.ts/,
            use: {
                ...devices['Desktop Chrome'],
                storageState: '.auth/admin.json',
            },
            dependencies: ['setup'],
        },
    ],
});
