# Suvd Studio

Demo booking site for a **fictional** beauty salon in Khan-Uul District, Ulaanbaatar. Portfolio piece.

## Layout

| Path | What | Deployed as |
| --- | --- | --- |
| `apps/web` | Next.js (App Router), Tailwind v4, OpenNext | Worker `suvd-web` |
| `apps/api` | Express 5, D1, QPay | Worker `suvd-api` |
| `packages/shared` | zod schemas, types, services, team, hours, slots, deposit | Bundled into both as TS source |

## Rules

- **All server logic and data live in `apps/api`.** No Next.js route handlers or server actions that touch data. Only the API talks to D1 or QPay.
- **Prices, durations, hours, stylists, slot, deposit and cancellation rules come from `packages/shared`.** Never hard-code or recompute them in an app. The API never trusts a price from the client.
- **All UI text is in `apps/web/src/content/mn.ts` and `en.ts`**, read through `dictionary.ts`. The exception is service, stylist and contact text, which is localized in `packages/shared`.
- The web app calls the API only through `apps/web/src/lib/api.ts`, which returns an `ApiResult` and never throws on API errors.
- A new or changed endpoint starts with its request and response schema in `packages/shared/src/schemas.ts`.
- The API returns error **codes** (`{ error, fields? }`, see `packages/shared/src/errors.ts`), not sentences. The web app translates them through the dictionary.

## API structure

`routes/` validates and responds; `services/` holds booking logic; `services/appointments-repo.ts` (reserving) and `services/appointment-status-repo.ts` (paying, cancelling) hold all SQL, with shared fragments in `appointment-sql.ts`; `lib/` holds QPay and validation; `config.ts` validates env vars. Throw `ApiError`, and let `middleware/error-handler.ts` format it.

## Things that are easy to break

- Dates (`YYYY-MM-DD`) and times (`HH:mm`) are Ulaanbaatar wall-clock strings. Use `getSalonClock`, never the local time zone.
- `insertIfFree` checks for overlap and inserts in one SQL statement. Splitting it reintroduces double booking.
- A PENDING appointment holds its slot for 15 minutes; PAID holds it until it is cancelled. Use `holdsSlot` in SQL instead of repeating the rule.
- `confirmPayment` checks the slot and records the payment in one SQL statement, like `insertIfFree`. A late payment for a taken slot becomes PAYMENT_AFTER_EXPIRY with its refund DUE.
- Phone numbers never go in a URL: Workers logs record URLs. That is why `/appointments/lookup` is a POST.
- `/payments/callback` is mounted before the JSON parser and never reads its body.
- Selected chips use `brass-selected`, not `brass`, to keep wine text at 4.5:1.
- `isDemoBusy` applies to start times only, and both availability and booking must use it.
- Never log request bodies: they contain names and phone numbers.
- Never edit an applied migration. Add a new one in `apps/api/migrations`.

## Tests

`cloudflare:workers` is replaced by `apps/api/src/test/cloudflare-workers.ts`, which provides a real in-memory D1. Add new bindings there too. Hook tests start with `// @vitest-environment happy-dom`.

## Conventions

- Next.js changes often: read `node_modules/next/dist/docs` before using an API.
- TypeScript is held at 6.0.x because `typescript-eslint` does not support 7 yet.
- Tailwind only. Fonts: `font-display` (Cormorant) and `font-sans` (Manrope).
- Before finishing: `npm run typecheck && npm run lint && npm test && npm run build`.
