import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const workerSource = await readFile(new URL('../cloudflare-groq-gateway/worker.js', import.meta.url), 'utf8');
const gatewaySource = await import('../cloudflare-groq-gateway/worker.js');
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
  assert.match(workerSource, /status='queued' AND run_after<=\?/);
  assert.match(workerSource, /shouldRetryProviderResponse/);
  assert.match(workerSource, /outcome_unknown=1/);
  assert.match(workerSource, /setAlarm\(Date\.now\(\) \+ 30000\)/);
  assert.match(workerSource, /setAlarm\(leaseUntil\)/);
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


test('expired running leases fail with unknown provider outcome instead of resubmitting and risking duplicate charges', async () => {
  const row = {
    id: '12345678-1234-1234-1234-123456789012',
    idempotency_key: 'expired-lease-attempt-1',
    type: 'groq.chat.completion',
    payload: JSON.stringify(validPayload),
    status: 'running',
    attempts: 1,
    max_attempts: 3,
    created_at: Date.now() - 60000,
    updated_at: Date.now() - 60000,
    run_after: Date.now() - 60000,
    lease_until: Date.now() - 1000,
    outcome_unknown: 0
  };
  class FakeSql {
    constructor() { this.rows = [row]; this.outbox = new Map(); }
    exec(sql, ...args) {
      if (/^CREATE TABLE|^CREATE INDEX/.test(sql.trim())) return { toArray: () => [] };
      if (sql.includes("SET status='failed'") && sql.includes("WHERE status='running' AND lease_until<=?")) {
        for (const item of this.rows) {
          if (item.status === 'running' && item.lease_until <= args[1]) {
            item.status = 'failed';
            item.updated_at = args[0];
            item.lease_until = null;
            item.error = 'Execution lease expired; the provider may have processed this request. Check provider usage before manually retrying.';
            item.outcome_unknown = 1;
          }
        }
        return { toArray: () => [] };
      }
      if (sql.includes('SELECT t.id,t.status FROM tasks t LEFT JOIN push_outbox')) {
        return { toArray: () => this.rows.filter(item => ['completed','failed','cancelled'].includes(item.status)).map(item => ({id:item.id,status:item.status})) };
      }
      if (sql.includes('INSERT OR IGNORE INTO push_outbox')) {
        this.outbox.set(args[0],{id:args[0],taskId:args[1],status:args[2]});
        return { toArray: () => [] };
      }
      if (sql.includes('INSERT OR IGNORE INTO push_deliveries') || sql.startsWith('DELETE FROM push_deliveries') || sql.startsWith('DELETE FROM push_outbox') || sql.startsWith('DELETE FROM push_subscriptions') || sql.startsWith('UPDATE push_deliveries')) {
        return { toArray: () => [] };
      }
      if (sql.includes("SELECT * FROM tasks WHERE status='queued' AND run_after<=?")) {
        return { toArray: () => this.rows.filter(item => item.status === 'queued' && item.run_after <= args[0]).slice(0, 1) };
      }
      if (sql.includes('SELECT MIN(next_at) AS next_at FROM push_deliveries')) return { toArray: () => [{ next_at: null }] };
      if (sql.includes("SELECT MIN(CASE WHEN status='queued' THEN run_after WHEN status='running' THEN lease_until END)")) {
        const active = this.rows.filter(item => item.status === 'queued' || item.status === 'running');
        return { toArray: () => [{ next_at: active.length ? Math.min(...active.map(item => item.status === 'queued' ? item.run_after : item.lease_until)) : null }] };
      }
      throw new Error('Unexpected SQL in lease-expiry test: ' + sql);
    }
  }
  const storage = { setAlarm: async () => {}, deleteAlarm: async () => {} };
  const sql = new FakeSql();
  const ctx = { storage: { ...storage, sql }, blockConcurrencyWhile: fn => fn() };
  const queue = new gatewaySource.WritheonTaskQueue(ctx, { GROQ_API_KEY: 'test-key' });
  const originalFetch = globalThis.fetch;
  let providerCalls = 0;
  globalThis.fetch = async () => { providerCalls++; throw new Error('Provider must not be called for an expired lease.'); };
  try {
    await queue.processNextTask();
  } finally {
    globalThis.fetch = originalFetch;
  }
  assert.equal(providerCalls, 0, 'Expired ambiguous request must not be submitted again.');
  assert.equal(row.status, 'failed');
  assert.equal(row.outcome_unknown, 1);
  assert.match(row.error, /provider may have processed this request/i);
  assert.equal(sql.outbox.get('task:'+row.id+':failed')?.status,'failed','terminal failure is reconciled to the durable notification outbox before the alarm is cleared');
});


test('only explicit provider rate-limit rejections are automatically retried', () => {
  assert.equal(gatewaySource.shouldRetryProviderResponse(429, 1, 3), true);
  assert.equal(gatewaySource.shouldRetryProviderResponse(429, 3, 3), false);
  assert.equal(gatewaySource.shouldRetryProviderResponse(500, 1, 3), false);
  assert.equal(gatewaySource.shouldRetryProviderResponse(503, 1, 3), false);
  assert.equal(gatewaySource.shouldRetryProviderResponse(401, 1, 3), false);
  assert.equal(gatewaySource.providerOutcomeUnknown(500), true);
  assert.equal(gatewaySource.providerOutcomeUnknown(503), true);
  assert.equal(gatewaySource.providerOutcomeUnknown(429), false);
  assert.equal(gatewaySource.providerOutcomeUnknown(401), false);
});
