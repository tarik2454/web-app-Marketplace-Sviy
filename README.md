# Marketplace Sviy

Marketplace Sviy connects shoppers with local Ukrainian producers. Buyers can browse and save listings, place orders for pickup or Nova Poshta delivery, and leave reviews. Sellers can publish listings with photos and manage sales from their account.

This repository contains the Ukrainian-language web storefront and account area, built with Next.js, React, TypeScript, and Tailwind CSS.

[Live storefront](https://web-app-marketplace-sviy.vercel.app/) · [Backend API](https://github.com/tarik2454/backend-web-app-Marketplace-Sviy)

## Quick start

Install Node.js 24 and start the [Marketplace API](https://github.com/tarik2454/backend-web-app-Marketplace-Sviy#readme) on port `3001`.

```sh
git clone https://github.com/tarik2454/web-app-Marketplace-Sviy.git
cd web-app-Marketplace-Sviy
npm ci
cp .env.example .env.local
```

Set these values in `.env.local` to use the local API through the storefront's origin.

```dotenv
APP_ORIGIN=http://localhost:3000
MARKETPLACE_API_BASE_URL=http://127.0.0.1:3001
MARKETPLACE_PROXY_ORIGIN=http://127.0.0.1:3001
```

```sh
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Optional configuration

- Set `NOVA_POSHTA_API_KEY` to load delivery directories from Nova Poshta.
- For Google sign-in, match `AUTH0_ISSUER_URL` and `APP_ORIGIN` with the backend. Register `${APP_ORIGIN}/api/auth/google/callback` in Auth0.
- Set `NEXT_PUBLIC_API_BASE_URL` when the browser should call a separate public API origin. The public API, media, and Cloudinary settings in [`.env.example`](.env.example) are applied at build time.

### Docker

```sh
docker compose --env-file .env.local up --build
```

The container serves the frontend on port `3000`. If the API runs on the Docker Desktop host, use `http://host.docker.internal:3001` for the two API origins and keep `APP_ORIGIN` set to the address you open in the browser.

## Checks

```sh
npm run format:check
npm run lint
npm run type-check
npm test
```

Build the production bundle before running browser tests.

```sh
npm run build
npx playwright install chromium --only-shell
npm run test:e2e
```

Playwright runs the production build against test API responses. Release pull requests into `prod` also run a container smoke test against the NestJS API with an isolated MongoDB instance. Run `npm run check:bundle` after a build to check the JavaScript size budgets separately.

## Project structure

| Path                                                           | Responsibility                                             |
| -------------------------------------------------------------- | ---------------------------------------------------------- |
| [`src/app`](src/app)                                           | Pages, route-specific components, and Next.js API handlers |
| [`src/server`](src/server)                                     | Marketplace API requests and response parsing              |
| [`src/cache`](src/cache), [`src/stores`](src/stores)           | Catalogue caching and application state                    |
| [`src/components`](src/components), [`src/styles`](src/styles) | Shared UI, layout, and styles                              |
| [`tests`](tests), [`unit-tests`](unit-tests)                   | Playwright and Vitest suites                               |

## Deployment

Open feature and fix pull requests against `stage`. Release by opening a pull request from `stage` into `prod`. GitHub Actions runs the frontend checks on both pull request targets and again on the final `prod` commit. The required `verify` check includes the container smoke test on pull requests into `prod`. Vercel serves production from `prod` and creates preview deployments for working branches.

See the [deployment runbook](docs/deployment.md) for environment settings, post-deployment checks, and rollback.

## Documentation and support

- [Authentication API](docs/auth-api-contract.md)
- [Account API](docs/account-api-contract.md)
- [Order API](docs/order-api-contract.md)

For bugs and feature requests, open a [GitHub issue](https://github.com/tarik2454/web-app-Marketplace-Sviy/issues). Include the affected page or command and steps to reproduce the issue. The repository is maintained by [@tarik2454](https://github.com/tarik2454).
