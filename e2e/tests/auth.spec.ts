import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';

const bootstrap = '/api/v1/bootstrap';
const login = '/api/v1/auth/login';
const register = '/api/v1/auth/register';

function observe(page: Page) {
  const paths: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith('/api/v1/')) paths.push(path);
  });
  return paths;
}

async function cookie(page: Page, name: string) {
  return (await page.context().cookies(page.url())).find((c) => c.name === name);
}

async function token(page: Page) {
  const csrf = await cookie(page, 'XSRF-TOKEN');
  expect(Boolean(csrf?.value)).toBe(true);
  expect(csrf?.httpOnly).toBe(false);
  expect(csrf?.secure).toBe(page.url().startsWith('https:'));
  expect(csrf?.sameSite).toBe('Lax');
  expect(csrf?.path).toBe('/');
  return csrf!.value;
}

async function fill(page: Page, prefix: string, email: string, password: string) {
  await page.locator('#' + prefix + '-email').fill(email);
  await page.locator('#' + prefix + '-password').fill(password);
}

async function submit(page: Page, path: string, status: number, expected?: string) {
  const response = page.waitForResponse(
    (r) => new URL(r.url()).pathname === path && r.request().method() === 'POST',
  );
  await page.locator('button[type="submit"]').click();
  const result = await response;
  expect(result.status()).toBe(status);
  const header = await result.request().headerValue('x-xsrf-token');
  expect(header === (expected ?? null)).toBe(true);
}

test('registration, rejected login, rotation and authenticated deep link', async ({ page }) => {
  const paths = observe(page);
  const email = randomUUID() + '@example.test';
  const password = randomUUID() + '!';
  await page.goto('/register');
  await page.locator('#register-name').fill('Workspace Test');
  expect(paths).toEqual([bootstrap]);
  const first = await token(page);
  expect(Boolean(await cookie(page, 'SESSION'))).toBe(false);
  await fill(page, 'register', email, password);
  await submit(page, register, 201, first);
  await expect(page).toHaveURL(/\/login$/);
  expect(Boolean(await cookie(page, 'SESSION'))).toBe(false);
  await fill(page, 'login', email, 'invalid-password!');
  await submit(page, login, 401, first);
  await expect(page.getByRole('alert')).toContainText('Invalid email or password');
  await page.locator('#login-password').fill(password);
  await submit(page, login, 200, first);
  await expect(page).toHaveURL(/\/dashboard$/);
  const second = await token(page);
  expect(second !== first).toBe(true);
  const session = await cookie(page, 'SESSION');
  expect(session?.httpOnly).toBe(true);
  expect(session?.secure).toBe(page.url().startsWith('https:'));
  expect(session?.sameSite).toBe('Lax');
  expect(paths).toEqual([bootstrap, register, login, login]);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  expect((await token(page)) === second).toBe(true);
  expect(paths).toEqual([bootstrap, register, login, login, bootstrap]);
  const deep = '/dashboard?tab=profile#details';
  await page.route('**' + bootstrap, (route) => route.abort(), { times: 1 });
  await page.goto(deep);
  await expect(page.getByRole('alert')).toBeVisible();
  expect(page.url().endsWith(deep)).toBe(true);
  await page.getByRole('button', { name: 'Reload' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  expect(page.url().endsWith(deep)).toBe(true);
  // Simulate a session ID that no longer has a corresponding JDBC record.
  await page.context().addCookies([
    {
      name: 'SESSION',
      value: Buffer.from(randomUUID()).toString('base64'),
      url: page.url(),
      httpOnly: true,
      secure: session!.secure,
    },
  ]);
  await page.reload();
  await expect(page).toHaveURL(/\/login$/);
});

test('clean login bootstrap, invalid headers and missing cookie never replay login', async ({
  page,
}) => {
  const paths = observe(page);
  await page.goto('/login');
  await fill(page, 'login', randomUUID() + '@example.test', randomUUID() + '!');
  expect(paths).toEqual([bootstrap]);
  await token(page);
  for (const path of [login, register]) {
    for (const header of [null, 'incorrect']) {
      const result = await page.evaluate(
        async ({ path, header }) => {
          const headers = new Headers({ 'Content-Type': 'application/json' });
          if (header) headers.set('X-XSRF-TOKEN', header);
          const response = await fetch(path, { method: 'POST', headers, body: '{}' });
          return { status: response.status, code: (await response.json()).code };
        },
        { path, header },
      );
      expect(result).toEqual({ status: 403, code: 'INVALID_CSRF_TOKEN' });
    }
  }
  expect(paths).toEqual([bootstrap, login, login, register, register]);
  paths.length = 0;
  await page.context().clearCookies({ name: 'XSRF-TOKEN' });
  await submit(page, login, 403);
  await expect(page.getByRole('alert')).toContainText('Reload');
  await page.getByRole('button', { name: 'Reload' }).click();
  await expect(page.locator('#login-email')).toBeVisible();
  await token(page);
  expect(paths).toEqual([login, bootstrap]);
});
