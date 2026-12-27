import test from 'node:test';
import assert from 'node:assert/strict';
import {
  base64UrlDecode,
  base64UrlEncode,
  createVapidJwt,
  encryptWebPushPayload,
  sendWebPushNotification,
  validatePushSubscription
} from '../cloudflare-groq-gateway/web-push.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

async function makeSubscription() {
  const receiver = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']
  );
  const publicKey = new Uint8Array(await crypto.subtle.exportKey('raw', receiver.publicKey));
  const auth = crypto.getRandomValues(new Uint8Array(16));
  return {
    pair: receiver,
    subscription: {
      endpoint: 'https://fcm.googleapis.com/fcm/send/test-endpoint-token',
      expirationTime: null,
      keys: { p256dh: base64UrlEncode(publicKey), auth: base64UrlEncode(auth) }
    }
  };
}

async function hkdf(ikm, salt, info, length) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8
  ));
}

async function decryptSingleRecord(subscription, receiverPrivate, body) {
  const bytes = new Uint8Array(body);
  const salt = bytes.slice(0, 16);
  const recordSize = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(16, false);
  const keyLength = bytes[20];
  const senderPublic = bytes.slice(21, 21 + keyLength);
  const ciphertext = bytes.slice(21 + keyLength);
  assert.equal(recordSize, 4096);
  assert.equal(keyLength, 65);

  const receiverPublic = base64UrlDecode(subscription.keys.p256dh);
  const auth = base64UrlDecode(subscription.keys.auth);
  const senderKey = await crypto.subtle.importKey(
    'raw', senderPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []
  );
  const shared = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'ECDH', public: senderKey }, receiverPrivate, 256
  ));
  const info = new Uint8Array([
    ...encoder.encode('WebPush: info\0'), ...receiverPublic, ...senderPublic
  ]);
  const ikm = await hkdf(shared, auth, info, 32);
  const contentKey = await hkdf(ikm, salt, encoder.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(ikm, salt, encoder.encode('Content-Encoding: nonce\0'), 12);
  const aesKey = await crypto.subtle.importKey('raw', contentKey, { name: 'AES-GCM' }, false, ['decrypt']);
  const plaintext = new Uint8Array(await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: nonce, tagLength: 128 }, aesKey, ciphertext
  ));
  assert.equal(plaintext.at(-1), 2);
  return plaintext.slice(0, -1);
}

async function makeVapid() {
  const pair = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']
  );
  return {
    publicKey: base64UrlEncode(new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey))),
    privateKeyPkcs8: base64UrlEncode(new Uint8Array(await crypto.subtle.exportKey('pkcs8', pair.privateKey))),
    publicCryptoKey: pair.publicKey
  };
}

test('base64url encoding round-trips binary values without padding', () => {
  const value = crypto.getRandomValues(new Uint8Array(32));
  const encoded = base64UrlEncode(value);
  assert.doesNotMatch(encoded, /[=+/]/);
  assert.deepEqual(base64UrlDecode(encoded), value);
  assert.throws(() => base64UrlDecode('not valid!'));
});

test('validates approved HTTPS push endpoint and P-256/auth key shapes', async () => {
  const { subscription } = await makeSubscription();
  assert.deepEqual(validatePushSubscription(subscription), subscription);
  for (const endpoint of [
    'http://fcm.googleapis.com/fcm/send/token',
    'https://127.0.0.1/private',
    'https://localhost/fcm/send/token',
    'https://attacker.example/push',
    'https://user@fcm.googleapis.com/fcm/send/token',
    'https://fcm.googleapis.com:8443/fcm/send/token'
  ]) {
    assert.throws(() => validatePushSubscription({ ...subscription, endpoint }));
  }
  assert.throws(() => validatePushSubscription({
    ...subscription, keys: { ...subscription.keys, auth: base64UrlEncode(new Uint8Array(8)) }
  }));
  assert.throws(() => validatePushSubscription({
    ...subscription, keys: { ...subscription.keys, p256dh: base64UrlEncode(new Uint8Array(65)) }
  }));
});

test('RFC 8291 aes128gcm encryption decrypts with the receiver subscription keys', async () => {
  const { pair, subscription } = await makeSubscription();
  const payload = encoder.encode(JSON.stringify({ title: 'Writheon update', body: 'A task is ready.' }));
  const encrypted = await encryptWebPushPayload(subscription, payload, {
    salt: Uint8Array.from({ length: 16 }, (_, index) => index + 1)
  });
  assert.equal(encrypted.length > payload.length + 100, true);
  assert.deepEqual(await decryptSingleRecord(subscription, pair.privateKey, encrypted), payload);
  await assert.rejects(() => encryptWebPushPayload(subscription, new Uint8Array(3801)), /3800-byte/);
});

test('VAPID JWT has the correct audience, subject, expiry and verifiable ES256 signature', async () => {
  const vapid = await makeVapid();
  const now = 1800000000;
  const token = await createVapidJwt(
    'https://fcm.googleapis.com/fcm/send/token',
    vapid.publicKey,
    vapid.privateKeyPkcs8,
    'mailto:security@writheon.example',
    now
  );
  const [headerPart, claimsPart, signaturePart] = token.split('.');
  const header = JSON.parse(decoder.decode(base64UrlDecode(headerPart)));
  const claims = JSON.parse(decoder.decode(base64UrlDecode(claimsPart)));
  assert.deepEqual(header, { typ: 'JWT', alg: 'ES256' });
  assert.equal(claims.aud, 'https://fcm.googleapis.com');
  assert.equal(claims.sub, 'mailto:security@writheon.example');
  assert.equal(claims.exp, now + 43200);
  assert.equal(await crypto.subtle.verify(
    { name: 'ECDSA', hash: 'SHA-256' },
    vapid.publicCryptoKey,
    base64UrlDecode(signaturePart),
    encoder.encode(headerPart + '.' + claimsPart)
  ), true);
  await assert.rejects(() => createVapidJwt(
    'https://attacker.example/push', vapid.publicKey, vapid.privateKeyPkcs8,
    'mailto:security@writheon.example', now
  ), /approved HTTPS/);
});

test('push sender uses encrypted payload, VAPID authorization and never follows redirects', async () => {
  const { subscription } = await makeSubscription();
  const vapid = await makeVapid();
  let captured;
  const result = await sendWebPushNotification(
    subscription,
    { title: 'Writheon update', body: 'A writing task has an update.' },
    { ...vapid, subject: 'mailto:security@writheon.example' },
    async (url, options) => {
      captured = { url, options };
      return new Response(null, { status: 201 });
    }
  );
  assert.deepEqual(result, { status: 201, ok: true });
  assert.equal(captured.url, subscription.endpoint);
  assert.equal(captured.options.method, 'POST');
  assert.equal(captured.options.redirect, 'manual');
  assert.match(captured.options.headers.Authorization, /^vapid t=.+, k=/);
  assert.equal(captured.options.headers['Content-Encoding'], 'aes128gcm');
  assert.equal(captured.options.headers['Content-Type'], 'application/octet-stream');
  assert.ok(captured.options.body.byteLength > 100);
});
