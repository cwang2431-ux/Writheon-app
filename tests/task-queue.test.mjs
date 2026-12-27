import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const workerSource = await readFile(new URL('../cloudflare-groq-gateway/worker.js', import.meta.url), 'utf8');
const gatewaySource = await import('data:text/javascript;base64,' + Buffer.from(workerSource).toString('base64'));
const worker = gatewaySource.default;
const validPayload = { model: 'openai/gpt-oss-120b', messages: [{ role: 'user', content: 'Draft one paragraph.' }] };

test('validates bounded, supported background chat submissions', () => {
  assert.equal(gatewaySource.validateTaskSubmission({ idempotencyKey: 'chapter-01-attempt-1', type: 'groq.chat.completion', payload: validPayload }), '');
  assert.match(gatewaySource.validateTaskSubmission({ type: 'groq.chat.completion', payload: validPayload }), /idempotency key/);
  assert.match(gatewaySource.validateTaskSubmission({ idempotencyKey: 'chapter-01-attempt-1', type: 'unsupported', payload: validPayload }), /Unsupported/);
  assert.match(gatewaySource.validateTaskSubmission({ idempotencyKey: 'chapter-01-attempt-1', type: 'groq.chat.completion', payload: { model: 'm', messages: [] } }), /messages/);
  assert.match(gatewaySource.validateTaskSubmission({ idempotencyKey: 'chapter-01-attempt-1', type: 'groq.chat.completion', payload: validPayload, maxAttempts: 5 }), /1 to 4/);
  assert.equal(gatewaySource.validateTaskSubmission({ idempotencyKey: 'chapter-01-attempt-1', type: 'groq.chat.completion', payload: validPayload, delayMs: 300000 }), '');
  assert.match(gatewaySource.validateTaskSubmission({ idempotencyKey: 'chapter-01-attempt-1', type: 'groq.chat.completion', payload: validPayload, delayMs: 300001 }), /delayMs/);
});

test('retry delay is exponential and capped', () => {
  assert.equal(gatewaySource.retryDelayMs(1), 2000);
  assert.equal(gatewaySource.retryDelayMs(2), 4000);
  assert.equal(gatewaySource.retryDelayMs(3), 8000);
  assert.equal(gatewaySource.retryDelayMs(9), 60000);
});

test('durable queue class and SQLite schema are present in the Worker module', () => {
  assert.equal(typeof gatewaySource.WritheonTaskQueue, 'function');
  assert.match(workerSource, /CREATE TABLE IF NOT EXISTS tasks/);
  assert.match(workerSource, /idempotency_key TEXT NOT NULL UNIQUE/);
  assert.match(workerSource, /async alarm\(alarmInfo\)/);
  assert.match(workerSource, /setAlarm\(/);
  assert.match(workerSource, /lease_until/);
  assert.match(workerSource, /attempts<max_attempts/);
  assert.match(workerSource, /outcome_unknown=1/);
  assert.match(workerSource, /setAlarm\(Date\.now\(\) \+ 30000\)/);
});

test('background task endpoint requires authentication and rejects invalid submissions', async () => {
  const env = { GROQ_API_KEY: 'provider-secret', WRITHEON_GATEWAY_TOKEN: 'private-token', ALLOWED_ORIGINS: 'https://writheon.example' };
  const base = 'https://gateway.example/api/tasks';
  const unauthenticated = await worker.fetch(new Request(base, {
    method: 'POST', headers: { Origin: 'https://writheon.example', 'Content-Type': 'application/json' },
    body: JSON.stringify({ idempotencyKey: 'chapter-01-attempt-1', type: 'groq.chat.completion', payload: validPayload })
  }), env);
  assert.equal(unauthenticated.status, 401);

  let forwarded = false;
  env.TASK_QUEUE = { idFromName: name => name, get: () => ({ fetch: async request => {
    forwarded = true;
    assert.equal(new URL(request.url).pathname, '/');
    return Response.json({ task: { status: 'queued' } }, { status: 202 });
  } }) };
  const invalid = await worker.fetch(new Request(base, {
    method: 'POST', headers: { Origin: 'https://writheon.example', 'X-Writheon-Token': 'private-token', 'Content-Type': 'application/json' },
    body: JSON.stringify({ idempotencyKey: 'short', type: 'groq.chat.completion', payload: validPayload })
  }), env);
  assert.equal(invalid.status, 400);
  assert.equal(forwarded, false);

  const accepted = await worker.fetch(new Request(base, {
    method: 'POST', headers: { Origin: 'https://writheon.example', 'X-Writheon-Token': 'private-token', 'Content-Type': 'application/json' },
    body: JSON.stringify({ idempotencyKey: 'chapter-01-attempt-1', type: 'groq.chat.completion', payload: validPayload })
  }), env);
  assert.equal(accepted.status, 202);
  assert.equal(forwarded, true);
  assert.equal(accepted.headers.get('Access-Control-Allow-Origin'), 'https://writheon.example');
});

test('task API fails closed when the Durable Object binding is absent', async () => {
  const env = { GROQ_API_KEY: 'provider-secret', WRITHEON_GATEWAY_TOKEN: 'private-token', ALLOWED_ORIGINS: 'https://writheon.example' };
  const response = await worker.fetch(new Request('https://gateway.example/api/tasks', {
    method: 'GET', headers: { Origin: 'https://writheon.example', 'X-Writheon-Token': 'private-token' }
  }), env);
  assert.equal(response.status, 503);
  assert.match((await response.json()).error.message, /TASK_QUEUE/);
});

test('Wrangler config declares a SQLite-backed Durable Object migration', async () => {
  const config = await readFile(new URL('../cloudflare-groq-gateway/wrangler.toml', import.meta.url), 'utf8');
  assert.match(config, /name = "TASK_QUEUE"/);
  assert.match(config, /class_name = "WritheonTaskQueue"/);
  assert.match(config, /new_sqlite_classes = \[ "WritheonTaskQueue" \]/);
});

test('task lookup by idempotency key supports recovery when the submit response was interrupted', async () => {
  const env = { GROQ_API_KEY: 'provider-secret', WRITHEON_GATEWAY_TOKEN: 'private-token', ALLOWED_ORIGINS: 'https://writheon.example' };
  let forwardedPath = '';
  env.TASK_QUEUE = { idFromName: name => name, get: () => ({ fetch: async request => {
    forwardedPath = new URL(request.url).pathname;
    return Response.json({ task: { id: '12345678-1234-1234-1234-123456789012', idempotencyKey: 'chapter-01-attempt-1', status: 'completed' } });
  } }) };
  const response = await worker.fetch(new Request('https://gateway.example/api/tasks/by-key/chapter-01-attempt-1', {
    method: 'GET', headers: { Origin: 'https://writheon.example', 'X-Writheon-Token': 'private-token' }
  }), env);
  assert.equal(response.status, 200);
  assert.equal(forwardedPath, '/by-key/chapter-01-attempt-1');
  assert.equal((await response.json()).task.idempotencyKey, 'chapter-01-attempt-1');
});
