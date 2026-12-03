# Authentication and profile API contract

The Nest API runs with the global `/api` prefix. The Next.js app proxies browser
authentication requests to the account routes below and keeps the refresh token
in an HttpOnly cookie. Profile requests use the same Nest routes with the
short-lived access token in the `Authorization` header.

## Configuration

Frontend server configuration:

- `MARKETPLACE_API_BASE_URL` is the server-only Nest origin, without an `/api`
  path. Auth Route Handlers return `503` if it is missing or invalid.
- `NEXT_PUBLIC_API_BASE_URL` optionally sets the API origin for browser Axios
  profile requests. When unset, requests use the app's same origin.
- `APP_ORIGIN` optionally pins the public app origin for auth mutation checks.
  Set it to the externally visible scheme and host when production runs behind a
  reverse proxy; do not include a path.

Nest configuration:

- `DB_HOST` and `JWT_SECRET` are required by the existing database and token
  setup.
- `RESEND_API_KEY` and `AUTH_EMAIL_FROM` enable password recovery email. The
  sender must be verified with Resend.
- `AUTH_EMAIL_API_URL` is optional and defaults to
  `https://api.resend.com/emails`. It can point to a compatible local fake
  provider in isolated tests.

Auth Route Handlers require a same-origin `Origin` header for mutations, reject
upstream redirects, and return private no-store responses.

## Session

### `POST /api/auth/login`

Request:

```json
{ "email": "buyer@example.test", "password": "..." }
```

The BFF calls `POST /api/account/user/login/`. Nest returns `access`, `refresh`,
and a safe `user` profile. Access tokens expire after 15 minutes. Refresh tokens
are single-use, rotated on refresh, stored as HMAC hashes in MongoDB, and expire
after 7 days or 30 days from the original session start, whichever comes first.

The browser response is:

```json
{
  "access": "...",
  "user": { "full_name": "...", "email": "...", "phone": "...", "address": {} }
}
```

The BFF stores `refresh` in the `sviy_refresh` HttpOnly cookie and never returns
it to browser JavaScript. The short-lived access token stays in Redux memory.

### `POST /api/auth/refresh`

Reads `sviy_refresh` from the request cookie and calls
`POST /api/account/user/refresh/` with `{ "refresh": "..." }`. Nest consumes the
stored token and returns a replacement `access` and `refresh`, plus the profile.
The cookie is replaced after rotation. Invalid or expired credentials return
`401` and clear the cookie. Upstream connectivity/configuration failures return
`503` and preserve the cookie for retry.

### `POST /api/auth/logout`

Calls `POST /api/account/user/logout/` with the refresh cookie. Nest revokes
that refresh credential. The BFF clears the cookie on every response.

### `POST /api/auth/register`

Request:

```json
{
  "full_name": "Buyer Example",
  "email": "buyer@example.test",
  "phone": "+380...",
  "password": "..."
}
```

Forwards to `POST /api/account/user/register/`. Registration does not create a
browser session. User roles cannot be assigned through registration or profile
updates.

The previous Nest `/api/auth/*` routes remain available to existing API clients;
login and refresh responses also include the legacy `accessToken` and
`refreshToken` field names.

## Password recovery

### `POST /api/account/user/reset_password/`

Request: `{ "email": "buyer@example.test" }`.

For an active account, Nest sends an 8-digit numeric code through Resend. The
code expires after 15 minutes, is stored as an HMAC hash, allows five attempts,
and can be reissued once per minute. Requests for unknown email addresses return
the same `{ "ok": true }` response. A provider delivery failure also returns
that opaque response. On a failed resend, the previous code remains usable; on
an initial delivery failure the undelivered code is disabled while the 60-second
cooldown remains. Missing email-provider configuration returns `503` uniformly
before account lookup.

### `POST /api/auth/password-reset-confirm`

Request:

```json
{ "email": "buyer@example.test", "code": "01234567", "password": "..." }
```

The BFF forwards to `POST /api/account/user/reset_password_confirm/`. The code
is single-use and must match the email. Success changes the password,
invalidates existing access tokens, revokes refresh sessions, and returns
`{ "ok": true }`. Invalid, expired, or exhausted codes return `400` with a
generic message. Registration, password changes, and password recovery require
at least eight characters, a letter, and a digit. UTF-8 encoded passwords are
limited to 72 bytes so bcrypt never truncates them silently.

## Authenticated profile requests

These routes require a valid Bearer access token. The global Nest guard checks
the JWT, confirms the user still exists and is active, and verifies the token
version. The request user ID is the Mongo ObjectId string.

- `GET /api/account/user/retrieve_me/`
- `PATCH /api/account/user/update_me/` with `full_name`, `phone`, and/or
  `address` (`city`, `street`, `number`). Email is accepted only when unchanged;
  email changes need a separate verification flow.
- `PUT /api/account/user/set_password_me/` with
  `{ "password": "...", "new_password": "..." }`.
- `POST /api/account/user/disable_me/` disables the account and revokes
  sessions.

The API also keeps the existing `/api/users` routes. Listing and deleting users
are administrator-only; reading or editing another user requires administrator
access. Passwords and roles cannot be changed through generic user updates.
