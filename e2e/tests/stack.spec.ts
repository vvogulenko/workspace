import { expect, test } from '@playwright/test';

test('loads Angular and forwards a same-origin API request to Spring', async ({ page }) => {
  await expect(async () => {
    const response = await page.goto('/', { timeout: 5000 });
    expect(response?.ok()).toBe(true);
  }).toPass({ timeout: 15_000 });
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole('heading', { name: 'Dashboard', exact: true })).toBeVisible();

  // The starter has no application API yet. Spring's JSON 404 proves the proxy works.
  const path = '/api/__starter_e2e_missing_route';
  await expect(async () => {
    const result = await page.evaluate(async (apiPath) => {
      const response = await fetch(apiPath, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(3000),
      });
      const contentType = response.headers.get('content-type') ?? '';
      const body: unknown = contentType.includes('application/json') ? await response.json() : null;
      return { status: response.status, body };
    }, path);
    expect(result).toMatchObject({ status: 404, body: { status: 404, path } });
  }).toPass({ timeout: 30_000 });
});
