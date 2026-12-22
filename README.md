# Сувд студи / Suvd Studio

Booking site for a **fictional** beauty salon in Khan-Uul District, Ulaanbaatar. A portfolio piece: the salon, its staff and its prices are made up, and by default no real payments are taken.

## Architecture

```
Browser
  │  pages                        │  fetch (CORS: WEB_ORIGIN only)
  ▼                               ▼
suvd-web (Worker)               suvd-api (Worker)
Next.js via OpenNext            Express via httpServerHandler
apps/web                        apps/api
  │                               │            │
  │                               ▼            ▼
  │                             D1 suvd-db   QPay Merchant API v2
  │                                          (mocked by default)
  └──────── packages/shared ──────┘
     zod schemas, types, services, team,
     hours, slot rules, deposit
```

All server logic and data live in the API; the web app has no data access of its own.

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | Liveness |
| `GET /availability?serviceId&stylistId&date` | Free start times. `stylistId` may be `any` |
| `POST /appointments` | Holds a slot for 15 minutes and creates the deposit invoice. 409 if taken |
| `POST /appointments/lookup` | Finds a booking by reference and phone number |
| `POST /appointments/:reference/cancel` | Cancels a booking and frees its slot. Refunds the deposit with more than 24 hours' notice |
| `POST /payments/check` | Checks an invoice and records its payment. The browser polls this |
| `POST /payments/callback` | Called by QPay (or the mock) once an invoice is paid |

Booking, looking up, cancelling and checking payments are rate limited per IP, and answer 429 `RATE_LIMITED`.

Errors look like `{ "error": "SLOT_TAKEN" }` or `{ "error": "VALIDATION", "fields": { "date": "closedDay" } }`.

## Run locally

Needs Node 22.19 or later.

```sh
npm install
npm run db:migrate:local
npm run dev              # web on :3000, API on :8787
```

No env files are needed. To override a default, copy `apps/web/.env.example` to `.env.local` or `apps/api/.dev.vars.example` to `.dev.vars`.

Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

On Windows, `npm run dev` is fine, but OpenNext does not guarantee Windows support for `preview` and `deploy`. Use WSL or CI if those misbehave.

## Create the D1 database

```sh
npx wrangler login
npx wrangler d1 create suvd-db
```

Put the printed id in `database_id` in `apps/api/wrangler.jsonc` (it is not a secret), then run `npm run db:migrate:remote`.

## Deploy

Every push to `main` runs the checks, applies D1 migrations and deploys both Workers (`.github/workflows/deploy.yml`). Set these in the GitHub repository first:

| Kind | Name | Value |
| --- | --- | --- |
| Secret | `CLOUDFLARE_API_TOKEN` | Token that can edit Workers Scripts and D1 |
| Variable | `WEB_ORIGIN` | e.g. `https://suvd-web.<subdomain>.workers.dev` |
| Variable | `NEXT_PUBLIC_API_URL` | e.g. `https://suvd-api.<subdomain>.workers.dev` |

If the token can reach more than one Cloudflare account, also add `account_id` to both `wrangler.jsonc` files.

To deploy by hand:

```sh
npm run deploy:api -- --var WEB_ORIGIN:https://suvd-web.<subdomain>.workers.dev --var API_ORIGIN:https://suvd-api.<subdomain>.workers.dev
NEXT_PUBLIC_API_URL=https://suvd-api.<subdomain>.workers.dev npm run deploy:web
```

Without `--var`, the API deploys with the dev origins: browsers will block calls from the live site, and QPay will be given a localhost callback URL.

## Payments: mock and live QPay

Payments are confirmed by QPay's callback, with the browser's polling as a fallback. The callback needs a secret of at least 32 characters. This creates a random one without showing it:

```sh
cd apps/api
node -e "process.stdout.write(crypto.randomBytes(32).toString('hex'))" | npx wrangler secret put PAYMENT_CALLBACK_SECRET
```

A shorter one stops the API from starting. With none, the callback is turned off: mock mode relies on polling, and live mode does not start. For local development, set it in `apps/api/.dev.vars`.

The secret never leaves the API. Each callback URL carries an HMAC of its own booking reference, and the callback only makes the API ask QPay whether the invoice is paid.

If a payment arrives after the 15-minute hold and someone else has taken the slot, the booking becomes `PAYMENT_AFTER_EXPIRY` with its refund marked `DUE`.

**Mock (default).** No QPay account needed. The invoice id contains its creation time, and the invoice counts as paid 6 seconds later.

**Live.** Used once all three secrets are set. Setting only some of them stops the API from starting, so it cannot fall back to mock payments by accident.

```sh
cd apps/api
npx wrangler secret put QPAY_USERNAME
npx wrangler secret put QPAY_PASSWORD
npx wrangler secret put QPAY_INVOICE_CODE
```

`QPAY_BASE_URL` defaults to `https://merchant.qpay.mn/v2`. The live client has **not** been tested against a real account: check `apps/api/src/lib/qpay-live.ts` against [developer.qpay.mn](https://developer.qpay.mn) first.

## Photo credits

Free to use under the [Unsplash License](https://unsplash.com/license), stored in `apps/web/src/assets`:

- [Salon interior](https://unsplash.com/photos/a-room-with-a-chair-sink-and-a-plant-in-it-Ui6DZ9A1eXU) by Daniel
- [Manicure](https://unsplash.com/photos/persons-hand-with-white-manicure-DtoWpHt2_d8) by Ellie Eshaghi
- [Salon mirror](https://unsplash.com/photos/black-and-silver-office-rolling-chair-beside-mirror-gI9rvJK61L8) by Giorgio Trovato

## Known limits

- Refunds marked `DUE` have to be sent by hand, and there is no staff screen that lists them. This covers late payments, and cancellations that QPay refuses to refund: it documents refunds for card payments only.
- Rate limits are counted per Cloudflare location, so they are approximate.
- About a quarter of start times are marked busy by a hash, to make the demo calendar look used.
