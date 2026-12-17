import type { Page } from '@playwright/test';

export async function addTestSession(page: Page, baseURL: string) {
  await page.context().addCookies([
    {
      name: 'sviy_refresh',
      value: 'test-session',
      url: baseURL,
      httpOnly: true,
      sameSite: 'Lax',
    },
  ]);
}
