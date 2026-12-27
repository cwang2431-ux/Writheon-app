# Writheon Web Push — implementation design and acceptance contract

**Status:** Core implementation is present on the development branch and passes automated CI. Live Cloudflare secret configuration, deployment and physical-device delivery acceptance remain outstanding.  
**Applies to:** `writheon-complete-build`, personal-use Cloudflare Worker and PWA.  
**Current verified base:** `b40f0174b6ce3cf98ccb730ff3e77c61d0e3cf9f6da4949a20c969140476bcb1`.

## 1. Why this work is required

The current PWA can store local notification history and display a browser notification while its JavaScript is running and permission is granted. The service worker has a `push` event receiver and a click handler. Those capabilities do **not** create a push subscription or cause a server to deliver push messages. A service worker cannot independently wake itself to poll the task queue after the browser closes.

The Cloudflare Worker already runs eligible Groq tasks through a SQLite-backed Durable Object after the page closes. The implementation now connects terminal task outcomes to standards-based Web Push using durable subscriptions and an outbox, without placing provider credentials or VAPID private keys in the browser. Actual delivery still requires the Worker secrets to be configured and a real subscribed device to pass acceptance testing.

## 2. Security and privacy constraints

1. VAPID private key material must exist only as Cloudflare Worker secrets. Never commit it, return it from an API, place it in browser storage, or include it in project backups.
2. The VAPID public key may be returned to the authenticated PWA and used as the `applicationServerKey` for `PushManager.subscribe()`.
3. Preserve the current exact HTTPS Origin allowlist and personal gateway-token check. This remains a single-owner personal deployment, not multi-user authentication.
4. Treat subscription endpoints as untrusted input. Require HTTPS, reject credentials, fragments, non-default ports, IP literals, localhost/private/link-local destinations, and any hostname outside a deliberately maintained push-service allowlist. Never turn this feature into a general-purpose URL fetch proxy.
5. Do not follow redirects when sending a push request. A redirect must be treated as a delivery failure; otherwise an allowed endpoint could redirect the Worker to an internal or attacker-controlled destination.
6. Never include manuscript text, prompts, AI output, book titles, author personal data or other sensitive project content in push payloads. Use generic status messages and an opaque task identifier only where needed.
7. Use authenticated subscription-management endpoints, bounded JSON bodies, strict field validation, endpoint deduplication, and subscription deletion on unsubscribe or permanent push-service responses (HTTP 404/410).
8. Push delivery failure must not change a successfully completed writing task into a failed task. Task execution and notification delivery are separate outcomes.
9. Apply bounded retries with backoff for transient network errors and push-service HTTP 429/5xx responses. Do not retry permanent 4xx responses other than a deliberately handled 404/410 cleanup.
10. Record delivery state without logging subscription endpoint URLs, auth secrets, VAPID private material or push payload contents.

## 3. Intended browser flow

1. The user opens Writheon Settings on an HTTPS origin.
2. A clear user-initiated control explains that system notifications require browser permission and may be unavailable under OS/browser battery or notification restrictions.
3. On a direct user gesture, request Notification permission. Do not request it automatically on page load.
4. Check for Service Worker, PushManager and secure-context support. If unsupported, retain local in-app notification history and explain the limitation.
5. Fetch the VAPID public key from the authenticated personal Worker.
6. Reuse an existing `PushSubscription` where it matches the current application server key; otherwise create one with `userVisibleOnly: true`.
7. Send the subscription JSON to the authenticated Worker for validated durable storage. If server storage fails, clearly report that OS push is not enabled; do not show a false success state.
8. On explicit disable, call `unsubscribe()` and remove the server-side record. Handle expired/revoked subscriptions during delivery as well.
9. Settings must distinguish: unsupported, permission not requested, permission denied, browser subscription absent, server registration failed, active subscription, and delivery unavailable/failed. Do not conflate permission granted with a working push channel.

## 4. Intended server API

All endpoints remain under the existing authenticated Worker origin and personal-token boundary:

- `GET /api/push/vapid-public-key` — return only the configured public VAPID key and required subject/configuration status.
- `POST /api/push/subscriptions` — validate and upsert a browser subscription (`endpoint`, `keys.p256dh`, `keys.auth`, optional expiration timestamp); return an opaque subscription identifier and state.
- `GET /api/push/status` — return VAPID readiness, registered-device count and delivery-state counts without exposing endpoint URLs or encryption keys.
- `DELETE /api/push/subscriptions/{subscriptionId}` — delete the exact stored subscription. The client must not select another owner's subscription; current deployment is single-owner.
- Internal Durable Object operations must never be directly exposed as unauthenticated public routes.

Implemented: subscription IDs are the first 128 bits of SHA-256(endpoint); endpoint and encryption keys are stored only in Durable Object SQLite; the personal deployment is capped at five subscriptions; expired subscriptions and old delivery/outbox records are cleaned up.

## 5. Delivery architecture

Use the existing `WritheonTaskQueue` Durable Object as the first delivery owner, with explicit separation between task state and notification outbox state.

- Persist a minimal notification outbox event when a task reaches a terminal state: completed, failed, or cancelled. A reconciliation pass repairs a crash between terminal task persistence, outbox creation and delivery fan-out.
- Durable Object alarms process pending deliveries separately from task state. Push failures do not alter the task's terminal state or remove its recoverable result.
- Implement RFC 8291 payload encryption (ECDH P-256, HKDF, AES-128-GCM and the `aes128gcm` content encoding) and RFC 8292 VAPID authorization (ES256 JWT with the push-service origin as audience and a short expiry).
- Validate the subscription public key/authentication-secret encodings and lengths before storage or encryption.
- Send to each validated endpoint with redirect handling disabled and a strict timeout/body-size bound.
- On 2xx success, record delivery. On 404/410, remove the expired subscription and expire its outstanding deliveries. On 429/5xx/network failure, schedule bounded retry (up to five attempts). On other permanent 4xx, record a non-retryable failure.
- Do not block the task worker on slow push delivery. A failed push must leave the generated task result available through normal task recovery.
- Keep notification payloads short, generic and versioned. The service worker must validate the payload shape and constrain click destinations to the same origin.

## 6. Required secrets and deployment behavior

A deployment must fail closed when any required VAPID configuration is missing or malformed. Required values:

- `VAPID_PUBLIC_KEY` — base64url-encoded uncompressed P-256 public point.
- `VAPID_PRIVATE_KEY` — server-only private key material in a documented import format.
- `VAPID_SUBJECT` — valid `mailto:` or HTTPS contact URI.

Implemented setup guide: `cloudflare-groq-gateway/WEB_PUSH_SETUP.md`. The local-only generator `scripts/generate-vapid-keys.mjs` emits P-256 public and PKCS#8 private key material to stdout without writing files. Configure all three values with `wrangler secret put`; never commit a production private key. Local tests generate ephemeral keys at runtime.

## 7. Test and release acceptance

### Unit and cryptographic tests
- Implemented and passing: RFC 8291 `aes128gcm` encryption/decryption round trip, record framing, P-256 ECDH, HKDF and AES-GCM authentication.
- Implemented and passing: VAPID ES256 JWT signature, audience, subject and expiry verification.
- Implemented and passing: malformed key, endpoint allowlist, auth-secret and payload-size rejection; VAPID public/private key-pair match validation.
- Implemented and passing: sender request uses encrypted payload, VAPID authorization and manual redirect handling.
- Verify no private key is returned by API responses.

### Worker/API tests
- Implemented and passing: authenticated origin/token boundary, public-key response privacy, subscription endpoint allowlist and subscription registration forwarding.
- Implemented and passing in local Wrangler: subscription storage survives Worker process restart; terminal cancellation creates durable delivery records; user unsubscribe removes the server-side subscription.
- Implemented and passing in the task-queue regression test: an expired running lease is persisted as a failed/unknown outcome and reconciled into the notification outbox before its recovery alarm is cleared.
- Implemented and passing in unit tests: 2xx sender response, redirect disabled, cryptographic payload, VAPID header, bounded payload and endpoint validation.
- Remaining integration coverage: exercise live push-service 404/410/429/5xx/timeout outcomes against a deployed Worker and verify bounded retries across actual Durable Object restarts.

### Browser and device acceptance
- Permission prompt is triggered only by an explicit user gesture.
- Automated Chromium mobile viewport/navigation and application smoke tests pass, and Settings exposes enable/disable/status controls. This is not equivalent to a real browser PushManager subscription.
- Still required on physical Android Chrome and desktop Chromium: enable/disable against a deployed Worker; real completion/failure notification while Writheon is closed/backgrounded; same-origin click navigation; permission-denied and revoked-subscription recovery.
- Test an actual deployed Worker and push service. Local mocks and service-worker event tests are not evidence of real closed-app delivery.

## 8. Current state and release claim

Implemented on `writheon-complete-build` and verified by CI:
- Local notification history, deduplication, browser notifications and service-worker push receiver/click handling.
- Settings controls for enabling/disabling a device subscription and viewing Worker/device/delivery status.
- Authenticated `GET /api/push/vapid-public-key`, `GET /api/push/status`, `GET/POST /api/push/subscriptions` and `DELETE /api/push/subscriptions/{id}` routes.
- VAPID configuration validation, including public/private key-pair verification.
- Durable SQLite subscription, outbox and delivery tables in the existing `WritheonTaskQueue` Durable Object.
- Reconciliation of terminal completed/failed/cancelled tasks into generic privacy-minimal notification events, run immediately after terminal state writes and before recovery alarms are cleared; repeated reconciliation repairs interrupted outbox fan-out.
- RFC 8291 encrypted push sender and RFC 8292 VAPID authorization; strict push-service hostname allowlist and redirects disabled.
- Bounded retries, permanent-failure handling, 404/410 subscription cleanup, stale-record cleanup and delivery-state reporting.
- Local-only VAPID key generator and Cloudflare setup guide.
- PWA cache version advanced to 1.6.9 so deployed devices receive the updated Settings UI.

Automated verification at the current checkpoint:
- 133 unit/architecture/export/gateway tests passed.
- Cloudflare Worker dry-run bundle validation passed.
- Local Wrangler SQLite Durable Object lifecycle, subscription persistence across process restart, cancellation outbox creation and unsubscribe passed.
- Official EPUBCheck 5.4.0 and independent PDF parser checks passed.
- Mobile Chromium browser smoke tests and clean PWA packaging/upload passed.
- Push workflow and PR workflow both passed on commit `b40f0174b6ce3cf98ccb730ff3e77c61d0e3cf9f6da4949a20c969140476bcb1`.

Still outstanding:
- Configure `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` as secrets in the actual Cloudflare account and deploy the updated Worker.
- Perform live end-to-end push delivery against real push services.
- Complete physical Android/desktop device acceptance, including closed-app delivery and notification-click behavior.
- Confirm browser/OS restrictions, permission-denied and subscription-expiry recovery in real devices.

**Do not claim closed-app push delivery is operational until the deployed Worker and at least one real subscribed device pass the acceptance tests above. The code path is implemented and CI-verified; live service delivery is not yet proven.**
