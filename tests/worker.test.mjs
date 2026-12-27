import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../cloudflare-groq-gateway/worker.js', import.meta.url), 'utf8');
const { default: worker } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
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
