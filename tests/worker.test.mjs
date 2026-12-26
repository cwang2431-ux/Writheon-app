
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source = await readFile(new URL('../cloudflare-groq-gateway/worker.js', import.meta.url), 'utf8');
const { default: worker } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const env = { GROQ_API_KEY: 'server-secret-not-in-browser', WRITHEON_GATEWAY_TOKEN: 'personal-token', ALLOWED_ORIGINS: 'https://writheon.example' };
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
    const r = await worker.fetch(new Request('https://worker.example/api/groq/openai/v1/models', { headers: { Origin: 'https://writheon.example', 'X-Writheon-Token': 'personal-token' } }), env);
    assert.equal(r.status, 200);
    assert.equal(captured.url, 'https://api.groq.com/openai/v1/models');
    assert.equal(captured.options.headers.Authorization, 'Bearer server-secret-not-in-browser');
    assert.equal(r.headers.get('Access-Control-Allow-Origin'), 'https://writheon.example');
  } finally { globalThis.fetch = oldFetch; }
});
test('validates chat payload and rejects streaming', async () => {
  const req = new Request('https://worker.example/api/groq/openai/v1/chat/completions', { method: 'POST', headers: { Origin: 'https://writheon.example', 'X-Writheon-Token': 'personal-token', 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'm', messages: [], stream: true }) });
  const r = await worker.fetch(req, env);
  assert.equal(r.status, 400);
});
test('rejects routes outside the explicit allowlist', async () => {
  const r = await worker.fetch(new Request('https://worker.example/api/groq/openai/v1/keys', { headers: { Origin: 'https://writheon.example', 'X-Writheon-Token': 'personal-token' } }), env);
  assert.equal(r.status, 404);
});
