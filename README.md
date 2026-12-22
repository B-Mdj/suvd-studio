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
| `POST /payments/check` | Checks an invoice and marks its appointment paid |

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
npm run deploy:api -- --var WEB_ORIGIN:https://suvd-web.<subdomain>.workers.dev
NEXT_PUBLIC_API_URL=https://suvd-api.<subdomain>.workers.dev npm run deploy:web
```

Without `--var`, the API deploys with the dev origin and browsers will block calls from the live site.

## Payments: mock and live QPay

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

- A payment made after the 15-minute hold is still recorded as paid, so it can overlap a newer booking for the same slot.
- Payment is only confirmed when the browser polls `/payments/check`; there is no QPay callback route.
- There is no rate limiting, so the public booking endpoint could be used to fill the calendar with holds.
- About a quarter of start times are marked busy by a hash, to make the demo calendar look used.
