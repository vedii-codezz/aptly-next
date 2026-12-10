import { defineConfig, devices } from "@playwright/test";

const PORT = 3210;
// BASE_URL runs the suite against a deployed site instead of a local build.
const BASE_URL = process.env.BASE_URL;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: { baseURL: BASE_URL ?? `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  // Runs the production build. Gemini is never called: tests intercept /api/extract-job.
  webServer: BASE_URL ? undefined : { command: `npm run build && npx next start -p ${PORT}`, url: `http://localhost:${PORT}`, timeout: 240_000, reuseExistingServer: !process.env.CI },
});
