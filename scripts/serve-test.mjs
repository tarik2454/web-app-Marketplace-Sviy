import { once } from 'node:events';
import { cp } from 'node:fs/promises';
import { createServer } from 'node:http';

// Run the real Next session handlers against an isolated, loopback-only test service.
const stub = createServer(async (req, res) => {
  let body = '';
  for await (const chunk of req) body += chunk;
  const data = body ? JSON.parse(body) : {};
  const user = { email: 'session@example.test', full_name: 'Тест сесії' };
  const path = req.url;
  let status = 401;
  let response = { detail: 'Invalid test session' };
  if (
    path === '/api/account/user/login/' &&
    data.email === user.email &&
    data.password === 'fixture-password'
  ) {
    status = 200;
    response = { access: 'test-access-1', refresh: 'test-refresh-1', user };
  } else if (
    path === '/api/account/user/refresh/' &&
    data.refresh === 'test-refresh-1'
  ) {
    status = 200;
    response = { access: 'test-access-2', refresh: 'test-refresh-2', user };
  } else if (
    path === '/api/account/user/logout/' &&
    data.refresh === 'test-refresh-2'
  ) {
    status = 204;
  }
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(status === 204 ? undefined : JSON.stringify(response));
});
stub.listen(0, '127.0.0.1');
await once(stub, 'listening');
process.env.MARKETPLACE_API_BASE_URL =
  'http://127.0.0.1:' + stub.address().port;

await cp(
  'src/assets/images/product-info/chili-peppers.jpeg',
  '.next/standalone/public/media/seller-photo.jpg'
);
await import('./serve.mjs');
