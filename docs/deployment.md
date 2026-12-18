# Marketplace Sviy deployment

## Before release

- In Vercel, confirm that `prod` is the production branch and that the GitHub check `verify` is selected under Deployment Checks. On the release pull request, `verify` requires the frontend checks and the container smoke test. After merge, `verify` confirms the frontend checks on the final `prod` commit.
- Set `APP_ORIGIN` separately for staging and production. Set `MARKETPLACE_API_BASE_URL` for server-side API requests and pass `MARKETPLACE_PROXY_ORIGIN` at build time for the Next.js proxy. If the browser calls the API directly, set `NEXT_PUBLIC_API_BASE_URL` and verify the `/media` route. Changes to `NEXT_PUBLIC_*` variables, including `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, require a new build.
- Vercel preview deployments use `noindex`. To allow indexing on a public self-hosted production instance, set `SITE_INDEXABLE=true` and `APP_ORIGIN` at build time and runtime. Before release, check `robots.txt`, `sitemap.xml`, and the canonical URL of a public product page.

## After deployment

1. Confirm that the deployment SHA in Vercel matches the commit that passed `verify`.
2. Run the `Deployment smoke probe` workflow in GitHub Actions for the target environment. It uses `STAGE_SITE_URL` or `PROD_SITE_URL` to check `/api/health`, `/`, and `/catalogue`.
3. Open the catalogue, a product page with a photo, and the sign-in page in a browser. In Vercel Runtime Logs, look for `next.request.error` events by release SHA and route. For Docker, check the container status and run `docker compose logs next-app`. `APP_RELEASE` sets the release identifier.

## Rollback

1. In Vercel, find the previous healthy production deployment and use Instant Rollback. If the API changed in the same release, first verify its compatibility with the previous frontend.
2. Recheck the homepage, catalogue, product page, and product photos on the production domain.
3. Once the fix is verified, promote the deployment. Confirm in Vercel that automatic assignment of the production domain is enabled again.
