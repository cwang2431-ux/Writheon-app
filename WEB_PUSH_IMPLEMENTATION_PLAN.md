# Writheon Web Push — implementation design and acceptance contract

**Status:** Design checkpoint only. No server-side Web Push sender or browser push-subscription lifecycle is implemented by this document.  
**Applies to:** `writheon-complete-build`, personal-use Cloudflare Worker and PWA.  
**Current verified base:** `fff88ec88d16c21dd6a76e19722b94998fc1918644263540c121dcbf2bac936a`.

## 1. Why this work is required

The current PWA can store local notification history and display a browser notification while its JavaScript is running and permission is granted. The service worker has a `push` event receiver and a click handler. Those capabilities do **not** create a push subscription or cause a server to deliver push messages. A service worker cannot independently wake itself to poll the task queue after the browser closes.

The Cloudflare Worker already runs eligible Groq tasks through a SQLite-backed Durable Object after the page closes. Its completion/failure state is durable, but the user currently needs to reopen Writheon to see the result. This design connects those existing task outcomes to standards-based Web Push without placing provider credentials or VAPID private keys in the browser.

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
- `DELETE /api/push/subscriptions/{subscriptionId}` — delete the exact stored subscription. The client must not select another owner's subscription; current deployment is single-owner.
- Internal Durable Object operations must never be directly exposed as unauthenticated public routes.

Subscription records should be keyed by a stable digest of the endpoint rather than exposing raw endpoint URLs as identifiers. Store endpoint and encryption keys only in the Durable Object's private SQLite storage. Bound the number of subscriptions for this personal deployment and define retention/cleanup behavior.

## 5. Delivery architecture

Use the existing `WritheonTaskQueue` Durable Object as the first delivery owner, with explicit separation between task state and notification outbox state.

- Persist a minimal notification outbox event when a task reaches a terminal state: completed, failed, or cancelled.
- A durable alarm processes pending outbox deliveries independently of the task state transition.
- Implement RFC 8291 payload encryption (ECDH P-256, HKDF, AES-128-GCM and the `aes128gcm` content encoding) and RFC 8292 VAPID authorization (ES256 JWT with the push-service origin as audience and a short expiry).
- Validate the subscription public key/authentication-secret encodings and lengths before storage or encryption.
- Send to each validated endpoint with redirect handling disabled and a strict timeout/body-size bound.
- On 201/202 success, record delivery. On 404/410, delete the expired subscription. On 429/5xx/network failure, schedule bounded retry. On other permanent 4xx, record a non-retryable failure.
- Do not block the task worker on slow push delivery. A failed push must leave the generated task result available through normal task recovery.
- Keep notification payloads short, generic and versioned. The service worker must validate the payload shape and constrain click destinations to the same origin.

## 6. Required secrets and deployment behavior

A deployment must fail closed when any required VAPID configuration is missing or malformed. Required values:

- `VAPID_PUBLIC_KEY` — base64url-encoded uncompressed P-256 public point.
- `VAPID_PRIVATE_KEY` — server-only private key material in a documented import format.
- `VAPID_SUBJECT` — valid `mailto:` or HTTPS contact URI.

The setup guide must explain secure key generation, one-time secret configuration, public-key rotation implications, and redeployment. Never generate or commit a production private key in CI. Local tests may generate ephemeral keys at runtime.

## 7. Test and release acceptance

### Unit and cryptographic tests
- RFC 8291 encryption/decryption round trip using independently generated receiver keys.
- Verify content encoding framing, salt, record size, ephemeral public key and AES-GCM authentication.
- VAPID JWT signature verification, audience, subject and expiry.
- Reject malformed keys, invalid auth secrets, oversized payloads and unsupported encodings.
- Verify no private key is returned in any API response or logs.

### Worker/API tests
- Origin/token checks apply to every route.
- Public-key endpoint returns only public material.
- Subscription validation rejects HTTP, userinfo, fragments, non-default ports, private/local/IP destinations and unapproved hosts.
- Upsert deduplicates; delete removes only the requested record.
- Redirects are not followed.
- 201/202, 404/410, 429, 5xx, timeout and malformed responses produce the specified outbox/subscription states.
- Push failure never alters task terminal state or destroys task results.
- Outbox retries are bounded and survive a Durable Object process restart.
- Subscription count, payload size, attempt count and retention are bounded.

### Browser and device acceptance
- Permission prompt is triggered only by an explicit user gesture.
- Enable/disable lifecycle works in Android Chrome and desktop Chromium.
- A real subscribed device receives a completion and failure notification while the PWA is closed or backgrounded, subject to OS settings and connectivity.
- Tapping the notification opens/focuses the same-origin Writheon task context.
- Permission denial, revoked subscription, browser unsupported state, offline state and server errors remain understandable and recoverable.
- Test an actual deployed Worker and push service. Local mocks and service-worker event unit tests are not evidence of real closed-app delivery.

## 8. Current state and release claim

Implemented today:
- Local notification history with event-ID deduplication and bounded history.
- User-gesture browser notification permission request.
- Browser notification display while app code is active and permission is granted.
- Service-worker `push` event receiver and same-origin click handling.
- Completion notice on recovered chapter save; failure/cancellation notices for chapter background tasks.
- Persistent Groq task execution through the SQLite Durable Object, with local Wrangler restart/lifecycle coverage.

Not implemented by this design document:
- Browser PushManager subscription creation/renewal/unsubscribe flow.
- Server-side subscription storage.
- VAPID key management or signing.
- RFC 8291 payload encryption and server-side push sender.
- Durable notification outbox, delivery retries and expired-subscription cleanup.
- Real deployed push delivery or physical Android closed-app acceptance.

**Do not describe Writheon as supporting closed-app push notifications until every applicable implementation, integration and real-device acceptance gate above has passed.**
