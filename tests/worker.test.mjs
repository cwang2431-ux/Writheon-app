import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../cloudflare-groq-gateway/worker.js';
import { base64UrlEncode } from '../cloudflare-groq-gateway/web-push.js';
const env = { GROQ_API_KEY: 'server-secret-not-in-browser', WRITHEON_GATEWAY_TOKEN: 'personal-token', ALLOWED_ORIGINS: 'https://writheon.example' };
const headers = { Origin: 'https://writheon.example', 'X-Writheon-Token': 'personal-token' };
function chat(body, extraHeaders = {}) {
  return new Request('https://worker.example/api/groq/openai/v1/chat/completions', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json', ...extraHeaders },
    body: JSON.stringify(body)
  });
}

test('rejects origins not on the allowlist', async () => {
  const r = await worker.fetch(new Request('https://worker.example/api/groq/openai/v1/models', { headers: { Origin: 'https://attacker.example', 'X-Writheon-Token': 'personal-token' } }), env);
  assert.equal(r.status, 403);
});
test('rejects missing or incorrect personal gateway token', async () => {
  const r = await worker.fetch(new Request('https://worker.example/api/groq/openai/v1/models', { headers: { Origin: 'https://writheon.example' } }), env);
  assert.equal(r.status, 401);
});
test('forwards allowed model-list requests with the server-side Groq key', async () => {
  const oldFetch = globalThis.fetch;
  let captured;
  globalThis.fetch = async (url, options) => { captured = { url, options }; return new Response(JSON.stringify({ data: [{ id: 'model-test' }] }), { status: 200, headers: { 'Content-Type': 'application/json' } }); };
  try {
    const r = await worker.fetch(new Request('https://worker.example/api/groq/openai/v1/models', { headers }), env);
    assert.equal(r.status, 200);
    assert.equal(captured.url, 'https://api.groq.com/openai/v1/models');
    assert.equal(captured.options.headers.Authorization, 'Bearer server-secret-not-in-browser');
    assert.equal(r.headers.get('Access-Control-Allow-Origin'), 'https://writheon.example');
    assert.equal(r.headers.get('Cache-Control'), 'no-store');
  } finally { globalThis.fetch = oldFetch; }
});
test('forwards valid bounded chat requests', async () => {
  const oldFetch = globalThis.fetch;
  let captured;
  globalThis.fetch = async (url, options) => { captured = { url, options }; return new Response('{"choices":[]}', { status: 200 }); };
  try {
    const r = await worker.fetch(chat({ model: 'openai/gpt-oss-120b', messages: [{ role: 'user', content: 'Hello' }] }), env);
    assert.equal(r.status, 200);
    assert.equal(captured.url, 'https://api.groq.com/openai/v1/chat/completions');
    assert.equal(JSON.parse(captured.options.body).messages.length, 1);
  } finally { globalThis.fetch = oldFetch; }
});
test('rejects streaming requests', async () => {
  const r = await worker.fetch(chat({ model: 'm', messages: [{ role: 'user', content: 'Hi' }], stream: true }), env);
  assert.equal(r.status, 400);
});
test('rejects empty, excessive and malformed message lists', async () => {
  for (const body of [
    { model: 'm', messages: [] },
    { model: 'm', messages: Array.from({ length: 101 }, () => ({ role: 'user', content: 'x' })) },
    { model: 'm', messages: [{ role: 'owner', content: 'x' }] },
    { model: 'm', messages: [{ role: 'user', content: 42 }] }
  ]) {
    const r = await worker.fetch(chat(body), env);
    assert.equal(r.status, 400);
  }
});
test('rejects malformed model identifiers and non-JSON content types', async () => {
  const invalidModel = await worker.fetch(chat({ model: 'https://attacker.example/path', messages: [{ role: 'user', content: 'x' }] }), env);
  const wrongType = await worker.fetch(chat({ model: 'm', messages: [{ role: 'user', content: 'x' }] }, { 'Content-Type': 'text/plain' }), env);
  assert.equal(invalidModel.status, 400);
  assert.equal(wrongType.status, 415);
});
test('rejects routes outside the explicit allowlist', async () => {
  const r = await worker.fetch(new Request('https://worker.example/api/groq/openai/v1/keys', { headers }), env);
  assert.equal(r.status, 404);
});
test('returns a sanitized timeout response when the provider does not respond', async () => {
  const oldFetch = globalThis.fetch;
  globalThis.fetch = async () => { const error = new Error('secret internal detail'); error.name = 'AbortError'; throw error; };
  try {
    const r = await worker.fetch(new Request('https://worker.example/api/groq/openai/v1/models', { headers }), env);
    const payload = await r.json();
    assert.equal(r.status, 504);
    assert.match(payload.error.message, /provider did not respond/);
    assert.doesNotMatch(payload.error.message, /secret internal detail/);
  } finally { globalThis.fetch = oldFetch; }
});


test('serves only a validated VAPID public key to authenticated Writheon clients', async () => {
  const pair = await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const publicKey = base64UrlEncode(new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey)));
  const privateKey = base64UrlEncode(new Uint8Array(await crypto.subtle.exportKey('pkcs8',pair.privateKey)));
  const response = await worker.fetch(new Request('https://worker.example/api/push/vapid-public-key',{headers}),{
    ...env,VAPID_PUBLIC_KEY:publicKey,VAPID_PRIVATE_KEY:privateKey,VAPID_SUBJECT:'mailto:security@writheon.example'
  });
  const payload = await response.json();
  assert.equal(response.status,200);
  assert.equal(payload.publicKey,publicKey);
  assert.equal(payload.enabled,true);
  assert.equal(JSON.stringify(payload).includes(privateKey),false);
});

test('refuses incomplete or malformed VAPID configuration without exposing secrets', async () => {
  const response = await worker.fetch(new Request('https://worker.example/api/push/vapid-public-key',{headers}),{
    ...env,VAPID_PUBLIC_KEY:'bad',VAPID_PRIVATE_KEY:'bad',VAPID_SUBJECT:'mailto:security@writheon.example'
  });
  assert.equal(response.status,503);
  const payload = await response.json();
  assert.doesNotMatch(JSON.stringify(payload),/bad/);
});

test('rejects a VAPID public/private key mismatch', async () => {
  const first = await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const second = await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const publicKey = base64UrlEncode(new Uint8Array(await crypto.subtle.exportKey('raw',first.publicKey)));
  const wrongPrivate = base64UrlEncode(new Uint8Array(await crypto.subtle.exportKey('pkcs8',second.privateKey)));
  const response = await worker.fetch(new Request('https://worker.example/api/push/vapid-public-key',{headers}),{
    ...env,VAPID_PUBLIC_KEY:publicKey,VAPID_PRIVATE_KEY:wrongPrivate,VAPID_SUBJECT:'mailto:security@writheon.example'
  });
  assert.equal(response.status,503);
});

test('validates and forwards push subscription registration through the authenticated Durable Object binding', async () => {
  const pair = await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
  const p256dh = base64UrlEncode(new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey)));
  const auth = base64UrlEncode(crypto.getRandomValues(new Uint8Array(16)));
  const subscription = {endpoint:'https://fcm.googleapis.com/fcm/send/test-token',expirationTime:null,keys:{p256dh,auth}};
  let captured;
  const queue = {idFromName:name=>name,get:()=>({fetch:async request=>{captured={url:request.url,method:request.method,body:await request.json()};return new Response(JSON.stringify({registered:true}),{status:201,headers:{'Content-Type':'application/json'}})}})};
  const response = await worker.fetch(new Request('https://worker.example/api/push/subscriptions',{
    method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(subscription)
  }),{...env,TASK_QUEUE:queue});
  assert.equal(response.status,201);
  assert.equal(captured.url,'https://task-queue.internal/push/subscriptions');
  assert.equal(captured.method,'POST');
  assert.equal(captured.body.endpoint,subscription.endpoint);
});

test('rejects unapproved push endpoints before forwarding subscription data', async () => {
  let forwarded = false;
  const queue = {idFromName:name=>name,get:()=>({fetch:async()=>{forwarded=true;return new Response('{}')}})};
  const response = await worker.fetch(new Request('https://worker.example/api/push/subscriptions',{
    method:'POST',headers:{...headers,'Content-Type':'application/json'},
    body:JSON.stringify({endpoint:'https://attacker.example/collect',keys:{p256dh:'bad',auth:'bad'}})
  }),{...env,TASK_QUEUE:queue});
  assert.equal(response.status,400);
  assert.equal(forwarded,false);
});
