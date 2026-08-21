# Learning Journal — Webhook Verification

Part of the 5-day Northstar Retail Co. working simulation. My assigned
unfamiliar tool for the solo learning phase was **webhook verification**.

## Goal

Understand — hands-on, not just conceptually — how a receiver proves that
an incoming webhook request is authentic and hasn't been tampered with in
transit, then build a small prototype that demonstrates it clearly enough
to explain to someone else.

## What I did

1. **Started from the concept, not the code.** Before writing anything, I
   worked through the actual flow: sender and receiver share a secret in
   advance; the sender signs the payload with `HMAC-SHA256(secret, payload)`
   and attaches the result; the receiver recomputes the same HMAC and
   compares. A match means the payload is authentic and unmodified; a
   mismatch means reject it.

2. **Built the backend first, verification logic in isolation.** Wrote
   `signatureService.ts` with two small functions — `generateSignature()`
   and `isSignatureValid()` — before touching Express routing or the UI.
   Keeping the HMAC logic in its own file, independent of the HTTP layer,
   made it directly unit-testable and easy to point to as "this is the
   part that actually does verification."

3. **Used `crypto.timingSafeEqual` instead of `===`.** A naive string
   comparison returns as soon as it hits the first mismatched character,
   which leaks timing information an attacker could use to guess a
   signature byte-by-byte. Constant-time comparison closes that off. This
   was the one piece of the exercise that wasn't obvious going in — I'd
   have reached for `===` by default.

4. **Wrote the failure-path tests before the UI.** Six backend tests:
   valid signature passes; wrong signature fails; modified payload fails
   even with a valid original signature; wrong secret fails; missing
   fields return a clear 400; malformed JSON is rejected. Having these
   passing before building the frontend meant the UI was just a window
   onto logic I already trusted.

5. **Built the frontend around the working API**, not the other way
   around — payload/secret/signature panel, a result panel with an empty
   state, a "Quick Test Scenarios" section (valid / invalid signature /
   modified payload) so failure modes are one click away instead of
   requiring manual retyping, and a collapsible architecture diagram.

6. **Verified it end-to-end in an actual browser**, not just via the test
   suite — ran both dev servers, drove headless Chromium through the
   golden path (generate signature → verify → VERIFIED) and the failure
   paths (invalid signature → FAILED, empty signature → inline validation
   with no network call), and checked the console for errors. Screenshots
   confirmed the UI matched the intended design.

## What I understood better by the end

- Verification is a **rejection mechanism**, not just a check — the
  important design decision is what happens on failure (reject before
  processing), not just how the comparison is computed.
- The secret never travels with the request. If it did, the whole scheme
  would be pointless — anyone who can see the traffic could forge a valid
  signature.
- "Looks equal" and "is equal in constant time" are different properties,
  and the difference only matters under adversarial conditions — which is
  exactly the condition a public webhook endpoint is under.

## Deploying it

Once the prototype worked locally, the next question was how to make it
reachable without keeping a laptop's dev servers running. Vercel is built
around static frontends plus short-lived serverless functions, not a
long-running Express process — so rather than trying to force the existing
`server/` app to run there, I converted the two Express routes into two
Vercel functions (`frontend/api/webhooks/verify.ts` and
`generate-signature.ts`), reusing the exact same request/response shape so
the frontend's `fetch` calls didn't need to change between local dev and
production.

The one deliberate trade-off: the verification logic
(`signatureService.ts`, `validation.ts`) is duplicated into
`frontend/api/_lib/` rather than imported from `server/src/`. Vercel's
"Root Directory" setting scopes a monorepo deploy to one subfolder, and
reaching outside it for a serverless function's imports is a known source
of flaky builds. For ~90 lines of pure, already-tested logic, duplicating
it once — clearly labeled, in one file, pointing back at its source — was
the more reliable choice than fighting the platform to avoid a small
amount of repetition. Both copies are covered by the backend's existing
test suite in spirit, even though only the `server/` copy runs in CI;
that's a real trade-off to be aware of if the logic ever changes.

See [BLOCKERS.md](BLOCKERS.md) for the environment issues hit along the way.
