import { defineConfig, devices } from "@playwright/test";

// PW_PORT lets a run reuse a dev server already up on another port.
const PORT = Number(process.env.PW_PORT ?? 3111);
const baseURL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL, trace: "on-first-retry" },
  projects: [
    // PW_CHANNEL=chrome uses the installed Chrome instead of a downloaded Chromium.
    { name: "chromium", use: { ...devices["Desktop Chrome"], channel: process.env.PW_CHANNEL } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: `pnpm build && pnpm start -p ${PORT}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
