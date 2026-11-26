# 🎭 OrangeHRM Enterprise E2E Test Automation Framework

[![Playwright Tests - BrowserStack CI](https://github.com<YOUR_GITHUB_USERNAME>/orangehrm-playwright-ts-pom-browserstack/actions/workflows/browserstack-ci.yml/badge.svg)](https://github.com<YOUR_GITHUB_USERNAME>/orangehrm-playwright-ts-pom-browserstack/actions/workflows/browserstack-ci.yml)
![TypeScript](https://shields.io)
![Playwright](https://shields.io)
![BrowserStack](https://shields.io)

An enterprise-grade, end-to-end test automation framework built with **Playwright** and **TypeScript** using the **Page Object Model (POM)** design pattern. Automated against the [OrangeHRM Open Source Demo](https://orangehrmlive.com), this framework validates complex HR workflows—including employee onboarding, Role-Based Access Control (RBAC), leave management, Excel/CSV data-driven execution, and parallel cross-browser testing on **BrowserStack** via **GitHub Actions CI/CD**.

---

## 🚀 Key Architectural Highlights

* **Strict Page Object Model (POM):** Clean separation of concerns—all static and parameterized locators live at the top of each Page Object (`HomePage`, `PimPage`, `AdminPage`, `LeavePage`), while all `expect()` validations remain centralized in `.spec.ts` files.
* **Authentication Reuse (`storageState`):** Global `auth.setup.spec.ts` authenticates once as `Admin` and persists session state to `.auth/admin.json`, cutting test execution time across parallel workers.
* **Custom Fixture Dependency Injection:** `fixtures/pomFixtures.ts` injects Page Objects directly into tests without repetitive boilerplate instantiation.
* **Hybrid Data-Driven Testing (Excel + CSV):** Powered by `xlsx` (SheetJS), reading employee profiles from `test-data/employeeData.xlsx` (`EmployeeData` sheet) and leave configurations from `test-data/leaveData.csv`, with automatic weekend-to-weekday date normalization.
* **End-to-End RBAC Verification:** Provisions an `ESS` user via the `Admin` module, launches an isolated unauthenticated browser context (`browser.newContext()`), and verifies restricted navigation (`Admin` and `PIM` modules hidden).
* **Self-Cleaning Test Data:** Generates unique runtime IDs (`uniqueId`) and deletes created system users and employee records via confirmation modals at the end of each run to prevent collisions on the shared demo database.
* **Parallel Cross-Browser Cloud Execution:** Integrated with `browserstack-node-sdk` to run concurrently across **Windows 11 (Chrome & Firefox)** and **macOS Sonoma (WebKit)** with full video recordings, traces, and HTML reports.

---

## 📁 Project Structure

```text
orangehrm-playwright-ts-pom-browserstack/
├── .github/
│   └── workflows/
│       └── browserstack-ci.yml      # GitHub Actions CI/CD parallel pipeline
├── fixtures/
│   └── pomFixtures.ts               # Custom Playwright fixture injections
├── pages/
│   ├── HomePage.ts                  # Login & sidepanel RBAC locators
│   ├── PimPage.ts                   # Employee onboarding & table search/delete
│   ├── AdminPage.ts                 # System user creation & role assignment
│   └── LeavePage.ts                 # Leave assignment & modal confirmation
├── test-data/
│   ├── employeeData.xlsx            # Excel dataset (Sheet: EmployeeData)
│   └── leaveData.csv                # CSV dataset for leave workflows
├── tests/
│   ├── auth.setup.spec.ts           # Global authentication setup
│   └── employee.spec.ts             # Data-driven E2E lifecycle & RBAC suite
├── utils/
│   ├── dataReader.ts                # Unified Excel & CSV parser
│   └── logger.ts                    # Timestamped CI-friendly logger
├── browserstack.yml                 # BrowserStack SDK & parallel matrix config
├── playwright.config.ts             # Playwright projects, timeouts & reporting
├── package.json
└── tsconfig.json
```

---

## 🛠️ Prerequisites & Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com<YOUR_GITHUB_USERNAME>/orangehrm-playwright-ts-pom-browserstack.git
   cd orangehrm-playwright-ts-pom-browserstack
   ```

2. **Install dependencies and Playwright browsers:**
   ```bash
   npm install
   npx playwright install
   ```

3. **Run tests locally:**
   * **Headless mode (parallel):**
     ```bash
     npm test
     ```
   * **Headed mode (visible browser):**
     ```bash
     npm run test:headed
     ```
   * **Playwright UI Mode (interactive debugging):**
     ```bash
     npm run test:ui
     ```
   * **View HTML Report & Videos:**
     ```bash
     npm run report
     ```

---

## ☁️ BrowserStack Parallel Execution & GitHub Actions CI/CD

### Running on BrowserStack Locally
Set your BrowserStack credentials as environment variables and trigger the SDK runner:

```powershell
# PowerShell (Windows)
\$env:BROWSERSTACK_USERNAME="your_browserstack_username"
\$env:BROWSERSTACK_ACCESS_KEY="your_browserstack_access_key"
npm run test:bs
```

### Automated CI/CD Pipeline
Every `push` or `pull_request` to `main` automatically triggers `.github/workflows/browserstack-ci.yml`:
1. Configures the following secrets in **GitHub Repository Settings → Secrets and variables → Actions**:
   * `BROWSERSTACK_USERNAME`
   * `BROWSERSTACK_ACCESS_KEY`
2. Executes the suite in parallel across **Chrome (Win 11)**, **WebKit (macOS Sonoma)**, and **Firefox (Win 11)** (`parallelsPerPlatform: 2`).
3. Uploads the complete **Playwright HTML Report** (including video recordings for passed/failed steps) as a downloadable workflow artifact.

---

## 🧪 End-to-End Test Scenario Covered

1. **Auth Setup:** Logs in as `Admin` and caches `.auth/admin.json`.
2. **PIM Onboarding:** Creates a new employee using data from `employeeData.xlsx` and validates the `Successfully Saved` toast.
3. **Admin RBAC Provisioning:** Assigns an `ESS` or `Admin` system user account to the onboarded employee and verifies the record in the `System Users` table.
4. **RBAC Enforcement Check:** Logs in as the newly created `ESS` user in a clean browser context and verifies `My Info` and `Leave` are visible while `Admin` and `PIM` are hidden.
5. **Leave Assignment:** Assigns leave using `leaveData.csv` (automatically shifting weekend dates to working weekdays) and handles the insufficient-balance confirmation modal.
6. **Teardown:** Deletes the system user and employee record via confirmation modals to keep the environment clean.
