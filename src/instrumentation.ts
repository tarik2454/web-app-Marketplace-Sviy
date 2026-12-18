import type { Instrumentation } from 'next';

export const onRequestError: Instrumentation.onRequestError = (
  _error,
  _request,
  { routePath, routeType }
) => {
  if (process.env.NODE_ENV !== 'production') return;

  // Log the route pattern, without the URL, request fields or exception payload.
  // eslint-disable-next-line no-console -- Vercel captures server stderr as runtime logs.
  console.error(
    JSON.stringify({
      event: 'next.request.error',
      route: routePath,
      type: routeType,
      environment: process.env.VERCEL_ENV ?? 'standalone',
      release: process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.APP_RELEASE,
    })
  );
};
