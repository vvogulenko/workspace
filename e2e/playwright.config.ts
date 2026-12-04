import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  forbidOnly: true,
  timeout: 60_000,
  use: {
    // Run against an existing Compose stack or another deployment of the app.
    baseURL: process.env['E2E_BASE_URL'] ?? 'https://127.0.0.1:8081',
  },
});
