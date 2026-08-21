# Webhook Verification Playground

See also: [JOURNAL.md](JOURNAL.md) (the learning process behind this
prototype) and [BLOCKERS.md](BLOCKERS.md) (environment issues hit along
the way and how they were resolved).

## Purpose

This is a **learning prototype**, built as part of a 5-day industry working
simulation for a fictional client, Northstar Retail Co. Its purpose is to help
a developer understand — hands-on — how a system verifies that an incoming
webhook request is authentic and has not been tampered with in transit.

It is not connected to any real third-party webhook provider, and it is not a
production inventory system. It is a small, focused tool for exploring one
concept: **HMAC signature verification**.

## How it works

```text
Payload + Secret
      ↓
  HMAC-SHA256
      ↓
Expected Signature
      ↓
    Compare
      ↓
Verified / Rejected
```

The sender and receiver share a secret that never travels with the request.
The sender computes `HMAC-SHA256(secret, payload)` and attaches the result as
a signature. The receiver recomputes the same HMAC independently and checks
whether the two signatures match:

- **Match** → the payload is authentic and unmodified. Accept it.
- **No match** → either the payload was altered, or the sender doesn't have
  the correct secret. Reject it.

The comparison is done with Node's `crypto.timingSafeEqual` rather than
`===`, so the check runs in constant time and doesn't leak information about
*how much* of the signature was correct — a plain string comparison can be
exploited to guess a signature one byte at a time.

## Project structure

```text
WEBHOOK/
  server/                    Express + TypeScript backend
    src/
      routes/                 POST /api/webhooks/verify, /generate-signature
      services/                signatureService.ts — HMAC generation + comparison
      utils/                   request validation, JSON checking
      types/
      app.ts                   Express app (testable, no listen())
      index.ts                 entry point — calls app.listen()
  frontend/                  React + TypeScript + Vite + Tailwind
    src/
      components/              WebhookRequestPanel, VerificationResultPanel, ...
      pages/                    PlaygroundPage.tsx — top-level state + wiring
      services/                 webhookApi.ts — fetch calls to the backend
      utils/                    JSON validation, quick-test-scenario data
      types/
    api/                      Vercel serverless functions (deployment only)
      webhooks/                 verify.ts, generate-signature.ts
      _lib/                     signatureService.ts, validation.ts — mirrors server/src
```

### Where each concept lives

| Concept | Location |
|---|---|
| Webhook request enters the app | [`server/src/routes/webhookRoutes.ts`](server/src/routes/webhookRoutes.ts) — `POST /verify` |
| Secret is received | Same route, from the request body (never logged) |
| HMAC signature is generated | [`server/src/services/signatureService.ts`](server/src/services/signatureService.ts) — `generateSignature()` |
| Received signature is compared | Same file — `isSignatureValid()` (timing-safe) |
| Verified / rejected decision | `verifyWebhookSignature()` in the same file, returned as `{ verified: boolean, ... }` |
| What happens on failure | The route returns `verified: false` with no exception; the frontend renders a "VERIFICATION FAILED" card instead of processing anything |

## Installation

```bash
# from the WEBHOOK/ directory
cd server && npm install
cd ../frontend && npm install
```

## Running the application

Two terminals:

```bash
# terminal 1 — backend, http://localhost:4000
cd server
npm run dev
```

```bash
# terminal 2 — frontend, http://localhost:5173
cd frontend
npm run dev
```

The frontend dev server proxies `/api/*` requests to `http://localhost:4000`,
so open **http://localhost:5173** — no separate API URL configuration needed.

## Testing

```bash
# backend — HMAC generation, timing-safe comparison, and API route tests
cd server
npm test

# frontend — JSON validation and UI behavior tests
cd frontend
npm test
```

Backend tests cover:

1. Correct payload + correct secret + correct signature → verified
2. Correct payload + wrong signature → rejected
3. Modified payload + original signature → rejected
4. Wrong secret + original signature → rejected
5. Missing signature / secret / payload → 400 with a clear error
6. Malformed / invalid JSON payload → 400 with a clear error

## Manual testing walkthrough

1. Open http://localhost:5173. The payload and secret are pre-filled; the
   signature field is empty.
2. Click **Generate Valid Signature** — the app asks the backend to compute
   the correct HMAC for the current payload + secret and fills it in.
3. Click **Verify Webhook** — you should see a green **✓ VERIFIED** card.
4. Change one character in the Signature field, then click **Verify Webhook**
   again — you should see a red **✕ VERIFICATION FAILED** card.
5. Restore the correct signature, then edit the Payload (e.g. change
   `quantity`), and click **Verify Webhook** — verification fails again,
   because the signature no longer matches the (now different) payload.
6. Use the **Quick Test Scenarios** buttons to load pre-built valid/invalid
   examples instantly.

## Deployment

The app deploys to [Vercel](https://vercel.com) as a single project:

- **Root Directory**: `frontend` (Vercel auto-detects the Vite framework —
  no build command override needed).
- **Frontend**: built as a static site (`vite build`).
- **Backend**: `frontend/api/webhooks/verify.ts` and
  `generate-signature.ts` deploy as Vercel serverless functions, served at
  the same `/api/webhooks/...` paths the Express server uses locally — the
  frontend's `fetch` calls don't need to change between dev and prod.

The `server/` Express app is **only used for local development** (it's
what `frontend`'s Vite dev-server proxy points to). It is not part of the
deployed site — deploying it as a second, always-on process wasn't
necessary for two stateless HMAC endpoints, and Vercel isn't built to run
a long-lived Express process anyway. `frontend/api/_lib/` intentionally
duplicates the small verification/validation logic from `server/src/`
rather than importing across that boundary, so the deployed function has
no dependency outside the `frontend/` project root. Keep both copies in
sync if you change the verification logic.

To deploy: push to GitHub, then in Vercel choose **Add New Project →
Import** this repo, and set **Root Directory** to `frontend` when
prompted. No environment variables are required.

## Learning notes

Webhook verification matters because a webhook endpoint is a public URL —
anyone who finds it can send it a POST request. Without verification, an
attacker could:

- Forge fake events (e.g. a fake "payment succeeded" webhook).
- Replay or tamper with a legitimate request in transit.

By checking a signature that only someone holding the shared secret could
have produced, the receiver can reject anything it can't prove is authentic,
*before* acting on it.
