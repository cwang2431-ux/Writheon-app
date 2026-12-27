// Writheon Web Push cryptography primitives.
// Implements RFC 8291 aes128gcm payload encryption and RFC 8292 VAPID authorization.
// No network request is made by the pure encryption/JWT helpers.
const encoder = new TextEncoder();
const decoder = new TextDecoder();

const ALLOWED_PUSH_HOSTS = new Set([
  'fcm.googleapis.com',
  'updates.push.services.mozilla.com',
  'web.push.apple.com'
]);
const MAX_PUSH_PAYLOAD_BYTES = 3800;
const PUSH_TIMEOUT_MS = 10000;

function concatBytes(...parts) {
  const length = parts.reduce((sum, part) => sum + part.byteLength, 0);
  const output = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.byteLength;
  }
  return output;
}

function base64UrlEncode(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlDecode(value) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new TypeError('Invalid base64url value.');
  }
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

async function hkdf(ikm, salt, info, length) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({
    name: 'HKDF',
    hash: 'SHA-256',
    salt,
    info
  }, key, length * 8);
  return new Uint8Array(bits);
}

function validatePushSubscription(subscription) {
  if (!subscription || typeof subscription !== 'object' || Array.isArray(subscription)) {
    throw new TypeError('Push subscription must be an object.');
  }
  if (typeof subscription.endpoint !== 'string' || subscription.endpoint.length > 2048) {
    throw new TypeError('Push subscription endpoint is missing or too long.');
  }
  let endpoint;
  try { endpoint = new URL(subscription.endpoint); }
  catch { throw new TypeError('Push subscription endpoint must be a valid URL.'); }
  if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password || endpoint.hash || endpoint.port) {
    throw new TypeError('Push subscription endpoint must be a plain HTTPS URL on the default port.');
  }
  if (!ALLOWED_PUSH_HOSTS.has(endpoint.hostname.toLowerCase())) {
    throw new TypeError('Push subscription endpoint host is not an approved push service.');
  }
  if (!subscription.keys || typeof subscription.keys !== 'object') {
    throw new TypeError('Push subscription encryption keys are missing.');
  }
  const p256dh = base64UrlDecode(subscription.keys.p256dh);
  const auth = base64UrlDecode(subscription.keys.auth);
  if (p256dh.length !== 65 || p256dh[0] !== 4) {
    throw new TypeError('Push subscription p256dh key must be an uncompressed P-256 point.');
  }
  if (auth.length !== 16) {
    throw new TypeError('Push subscription auth secret must be exactly 16 bytes.');
  }
  const expirationTime = subscription.expirationTime == null ? null : Number(subscription.expirationTime);
  if (expirationTime !== null && (!Number.isFinite(expirationTime) || expirationTime <= 0)) {
    throw new TypeError('Push subscription expiration time is invalid.');
  }
  return {
    endpoint: endpoint.href,
    keys: {
      p256dh: base64UrlEncode(p256dh),
      auth: base64UrlEncode(auth)
    },
    expirationTime
  };
}

async function encryptWebPushPayload(subscription, payload, options = {}) {
  const validated = validatePushSubscription(subscription);
  const plaintext = typeof payload === 'string' ? encoder.encode(payload) : new Uint8Array(payload);
  if (plaintext.byteLength > MAX_PUSH_PAYLOAD_BYTES) {
    throw new RangeError('Push payload exceeds the 3800-byte limit.');
  }

  const receiverPublic = base64UrlDecode(validated.keys.p256dh);
  const authSecret = base64UrlDecode(validated.keys.auth);
  const receiverKey = await crypto.subtle.importKey(
    'raw', receiverPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []
  );
  const senderPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']
  );
  const senderPublic = new Uint8Array(await crypto.subtle.exportKey('raw', senderPair.publicKey));
  const sharedSecret = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'ECDH', public: receiverKey }, senderPair.privateKey, 256
  ));

  // RFC 8291 section 3.4: authenticate the ECDH secret with the subscription auth secret.
  const keyInfo = concatBytes(encoder.encode('WebPush: info\0'), receiverPublic, senderPublic);
  const inputKeyMaterial = await hkdf(sharedSecret, authSecret, keyInfo, 32);

  const salt = options.salt ? new Uint8Array(options.salt) : crypto.getRandomValues(new Uint8Array(16));
  if (salt.length !== 16) throw new TypeError('Web Push salt must be exactly 16 bytes.');
  const contentKey = await hkdf(inputKeyMaterial, salt, encoder.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(inputKeyMaterial, salt, encoder.encode('Content-Encoding: nonce\0'), 12);
  const aesKey = await crypto.subtle.importKey('raw', contentKey, { name: 'AES-GCM' }, false, ['encrypt']);

  // A single final record ends with the 0x02 delimiter (RFC 8188).
  const recordPlaintext = concatBytes(plaintext, new Uint8Array([2]));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: nonce, tagLength: 128 }, aesKey, recordPlaintext
  ));

  const recordSize = 4096;
  const header = new Uint8Array(21 + senderPublic.length);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, recordSize, false);
  header[20] = senderPublic.length;
  header.set(senderPublic, 21);
  return concatBytes(header, ciphertext);
}

async function createVapidJwt(endpoint, publicKey, privateKeyPkcs8, subject, nowSeconds = Math.floor(Date.now() / 1000)) {
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || !ALLOWED_PUSH_HOSTS.has(url.hostname.toLowerCase())) {
    throw new TypeError('VAPID audience must be an approved HTTPS push-service origin.');
  }
  if (typeof subject !== 'string' || !(subject.startsWith('mailto:') || subject.startsWith('https://'))) {
    throw new TypeError('VAPID subject must be a mailto: or HTTPS contact URI.');
  }
  const publicBytes = base64UrlDecode(publicKey);
  if (publicBytes.length !== 65 || publicBytes[0] !== 4) {
    throw new TypeError('VAPID public key must be an uncompressed P-256 point.');
  }
  const privateBytes = base64UrlDecode(privateKeyPkcs8);
  const privateKey = await crypto.subtle.importKey(
    'pkcs8', privateBytes, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']
  );
  const header = base64UrlEncode(encoder.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = base64UrlEncode(encoder.encode(JSON.stringify({
    aud: url.origin,
    exp: nowSeconds + 12 * 60 * 60,
    sub: subject
  })));
  const signingInput = header + '.' + claims;
  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' }, privateKey, encoder.encode(signingInput)
  );
  return signingInput + '.' + base64UrlEncode(new Uint8Array(signature));
}

async function sendWebPushNotification(subscription, payload, vapid, fetchImpl = fetch) {
  const validated = validatePushSubscription(subscription);
  const body = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const encodedPayload = encoder.encode(body);
  if (encodedPayload.byteLength > MAX_PUSH_PAYLOAD_BYTES) {
    throw new RangeError('Push payload exceeds the 3800-byte limit.');
  }
  const encrypted = await encryptWebPushPayload(validated, encodedPayload);
  const token = await createVapidJwt(
    validated.endpoint,
    vapid.publicKey,
    vapid.privateKeyPkcs8,
    vapid.subject
  );
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), PUSH_TIMEOUT_MS);
  try {
    const response = await fetchImpl(validated.endpoint, {
      method: 'POST',
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        Authorization: 'vapid t=' + token + ', k=' + vapid.publicKey,
        'Content-Encoding': 'aes128gcm',
        'Content-Type': 'application/octet-stream',
        TTL: '60',
        Urgency: 'normal'
      },
      body: encrypted
    });
    return { status: response.status, ok: response.status >= 200 && response.status < 300 };
  } finally {
    clearTimeout(timeout);
  }
}

export {
  ALLOWED_PUSH_HOSTS,
  MAX_PUSH_PAYLOAD_BYTES,
  base64UrlDecode,
  base64UrlEncode,
  createVapidJwt,
  encryptWebPushPayload,
  sendWebPushNotification,
  validatePushSubscription
};
