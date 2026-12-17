import { expect, test } from '@playwright/test';

test('session exchanges and rotates refresh cookies on the server', async ({
  request,
  baseURL,
}) => {
  const headers = { Origin: baseURL! };
  const credentials = {
    email: 'session@example.test',
    password: 'fixture-password',
  };
  const login = await request.post('/api/auth/login', {
    headers,
    data: credentials,
  });
  expect(login.status()).toBe(200);
  expect(await login.json()).toMatchObject({ access: 'test-access-1' });
  expect(await login.text()).not.toContain('test-refresh');
  const cookie = login.headers()['set-cookie'];
  expect(cookie).toMatch(/HttpOnly/i);
  expect(cookie).toMatch(/Secure/i);
  const refresh = await request.post('/api/auth/refresh', {
    headers: { ...headers, Cookie: cookie.split(';')[0] },
  });
  expect(refresh.status()).toBe(200);
  expect(await refresh.json()).toMatchObject({ access: 'test-access-2' });
  expect(await refresh.text()).not.toContain('test-refresh');
  const rotated = refresh.headers()['set-cookie'].split(';')[0];
  expect(rotated).not.toEqual(cookie.split(';')[0]);
  const logout = await request.post('/api/auth/logout', {
    headers: { ...headers, Cookie: rotated },
  });
  expect(logout.ok()).toBe(true);
  expect(logout.headers()['set-cookie']).toMatch(/Max-Age=0/i);
});
