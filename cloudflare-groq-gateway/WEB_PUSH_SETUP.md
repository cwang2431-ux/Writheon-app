# Writheon Cloudflare Worker — Web Push setup

This setup enables standards-based Web Push delivery from the existing personal task Durable Object. It is separate from local notification history and browser notifications. Do not describe closed-app delivery as enabled until a real subscribed device receives and opens a test notification.

## Prerequisites

- Deploy the Worker from this directory using the existing `wrangler.toml`.
- Keep `GROQ_API_KEY` and `WRITHEON_GATEWAY_TOKEN` configured as Worker secrets.
- Use the exact Writheon HTTPS origin in `ALLOWED_ORIGINS`.
- The Worker remains a single-owner personal deployment. The browser-held gateway token is not multi-user authentication.

## 1. Generate VAPID keys locally

From the repository root, run:

```sh
node scripts/generate-vapid-keys.mjs mailto:you@example.com
```

Replace the example contact address with an address you control. The script prints three values and does not write any key files. Treat the private-key output as a secret; avoid shell-history capture, screenshots, logs and shared terminals.

The public key is the uncompressed P-256 point. The private key is PKCS#8 DER, base64url encoded. Writheon uses RFC 8291 payload encryption and RFC 8292 VAPID authorization.

## 2. Add the three Worker secrets

From `cloudflare-groq-gateway/`, run each command and paste the matching value when Wrangler prompts:

```sh
npx wrangler secret put VAPID_PUBLIC_KEY
npx wrangler secret put VAPID_PRIVATE_KEY
npx wrangler secret put VAPID_SUBJECT
```

Do not put any of these values in `wrangler.toml`, source code, GitHub Pages, browser local storage, or a project backup. Only the public key is returned by the authenticated `/api/push/vapid-public-key` endpoint. The Worker validates the key encodings before reporting configuration ready.

Then deploy:

```sh
npx wrangler deploy
```

Existing Durable Object SQLite databases are extended using `CREATE TABLE IF NOT EXISTS`; the existing task records are not dropped.

## 3. Enable a device in Writheon

1. Open Writheon over HTTPS and open Settings.
2. Ensure the personal Worker HTTPS URL and personal gateway token are saved under AI connection settings.
3. In Progress notifications, choose **Enable this device for background push**.
4. Grant the browser's notification permission when prompted.
5. Confirm the status reports the Worker VAPID configuration as ready and this device as registered.

The browser creates a `PushSubscription` on a direct user gesture and registers it with the authenticated Worker. Up to five devices are supported per personal deployment. Use **Disable this device** to delete the server-side subscription and unsubscribe the browser.

## 4. Delivery behavior

When a background chapter task reaches completed, failed, or cancelled, the Durable Object reconciles a minimal terminal event into its notification outbox. Delivery records are separate from task state. A notification failure never changes a successfully completed task into a failed task.

- Payloads contain only generic task status text and an opaque event ID. They do not contain manuscript text, prompts, book titles, AI output or author data.
- HTTP 404/410 removes an expired subscription.
- HTTP 429, 5xx and network failures receive bounded retries with backoff (up to five attempts).
- Other permanent 4xx responses are recorded as failed.
- Missing VAPID secrets block delivery without affecting task execution. Re-registering the device after secrets are configured re-queues blocked delivery records.
- Subscription endpoints are restricted to the exact FCM, Mozilla and Apple push-service hosts in the Worker module. Redirects are not followed.
- The authenticated `/api/push/status` endpoint reports configuration, device count and delivery-state counts without exposing endpoint URLs or encryption keys.

## 5. Acceptance test

1. Register one Android Chrome device and confirm its subscription appears in the Writheon status.
2. Submit a harmless background chapter task using a test project.
3. Close Writheon or leave it backgrounded.
4. Confirm the device receives a generic completion notification.
5. Tap it and confirm Writheon opens on its own origin.
6. Repeat with a task that safely fails or is cancelled.
7. Confirm push delivery failure does not change task status or remove its recoverable result.
8. Disable the device and verify the registered-device count decreases.

Local cryptographic tests, mocked push-service responses, and Wrangler Durable Object tests do not substitute for a real deployed Worker and physical Android acceptance. Browser and operating-system settings, connectivity, battery restrictions and push-service behavior can affect delivery.

## Key rotation

Changing the VAPID key pair invalidates existing subscriptions tied to the old application server key. Re-enable push on each device after rotation. Keep old private keys out of source control and revoke them securely when no longer needed.
