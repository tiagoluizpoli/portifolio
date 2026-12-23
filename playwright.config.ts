import { defineConfig, devices } from '@playwright/test';

// Parallel worktrees set their own port, so one never tests another's build.
const PORT = Number(process.env.TEST_PORT ?? 8788);

// Tests run against the built site in Cloudflare's local runtime: run `yarn build` first.
export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    // --ignore-lock keeps preview in the foreground; Astro 7 otherwise backgrounds it when it detects an agent.
    command: `yarn astro preview --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: false,
  },
});
