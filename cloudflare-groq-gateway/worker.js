import { validatePushSubscription, sendWebPushNotification, base64UrlDecode } from './web-push.js';

// Writheon 1.7.0 — personal-use Groq gateway and push delivery for Cloudflare Workers.
// Required Worker secrets/variables:
//   GROQ_API_KEY (secret): the provider API key; never put it in browser code.
//   WRITHEON_GATEWAY_TOKEN (secret): private personal-use access token.
//   ALLOWED_ORIGINS (plain text): comma-separated exact HTTPS origins hosting Writheon.
//
// Security boundary: the browser-held gateway token is extractable by the browser owner
// and is NOT multi-user authentication. Use only for a private personal deployment.
// Public/multi-user service requires real user authentication, per-user authorization,
// durable rate limiting/quotas and abuse monitoring (not supplied by this Worker).

const GROQ_BASE = 'https://api.groq.com';
const MAX_BODY_BYTES = 900000;
const MAX_MESSAGES = 100;
const MAX_MESSAGE_CHARS = 200000;
const UPSTREAM_TIMEOUT_MS = 60000;
const CHAT_ROLES = new Set(['system', 'developer', 'user', 'assistant', 'tool']);

function allowedOrigin(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allow = String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(x => x.trim())
    .filter(Boolean);
  return allow.includes(origin) ? origin : '';
}

async function hasValidVapidConfiguration(env) {
  try {
    const publicBytes = base64UrlDecode(env.VAPID_PUBLIC_KEY || '');
    if (publicBytes.length !== 65 || publicBytes[0] !== 4) return false;
    const publicKey = await crypto.subtle.importKey('raw',publicBytes,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    const privateBytes = base64UrlDecode(env.VAPID_PRIVATE_KEY || '');
    const privateKey = await crypto.subtle.importKey('pkcs8',privateBytes,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const signature = await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},privateKey,challenge);
    if (!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},publicKey,signature,challenge)) return false;
    const subject = env.VAPID_SUBJECT;
    if (typeof subject !== 'string') return false;
    if (subject.startsWith('mailto:')) return subject.length > 7 && subject.trim() === subject && !subject.includes(' ');
    if (subject.startsWith('https://')) return new URL(subject).protocol === 'https:';
    return false;
  } catch { return false; }
}

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Vary': 'Origin',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Writheon-Token',
    'Access-Control-Max-Age': '86400'
  };
}

function json(data, status, cors = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...cors
    }
  });
}

function validChatBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return 'Chat request must be a JSON object.';
  if (typeof body.model !== 'string' || !/^[A-Za-z0-9._/-]{1,128}$/.test(body.model)) return 'Chat request must include a valid model identifier.';
  if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > MAX_MESSAGES) return 'Chat request must include between 1 and 100 messages.';
  for (const message of body.messages) {
    if (!message || typeof message !== 'object' || Array.isArray(message) || !CHAT_ROLES.has(message.role)) return 'Each message must have a supported role.';
    const content = message.content;
    if (typeof content !== 'string' && !Array.isArray(content) && content !== null) return 'Message content must be text, a supported content array, or null.';
    if (typeof content === 'string' && content.length > MAX_MESSAGE_CHARS) return 'A message exceeds the 200,000 character limit.';
  }
  if (body.stream === true) return 'Streaming is not enabled in this gateway release.';
  return '';
}


const MAX_TASKS_PER_LIST = 50;
const TASK_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const TASK_TIMEOUT_MS = 25000;

export function validateTaskSubmission(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return 'Task request must be a JSON object.';
  if (typeof body.idempotencyKey !== 'string' || !/^[A-Za-z0-9._:-]{8,128}$/.test(body.idempotencyKey)) return 'Task request must include an 8–128 character idempotency key.';
  if (body.type !== 'groq.chat.completion') return 'Unsupported background task type.';
  const error = validChatBody(body.payload);
  if (error) return error;
  const maxAttempts = body.maxAttempts === undefined ? 3 : Number(body.maxAttempts);
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 4) return 'maxAttempts must be an integer from 1 to 4.';
  const delayMs = body.delayMs === undefined ? 0 : Number(body.delayMs);
  if (!Number.isInteger(delayMs) || delayMs < 0 || delayMs > 300000) return 'delayMs must be an integer from 0 to 300000.';
  return '';
}

export function retryDelayMs(attempt) {
  return Math.min(60000, 2000 * Math.pow(2, Math.max(0, Number(attempt) - 1)));
}

export function shouldRetryProviderResponse(status, attempts, maxAttempts) {
  // A 429 is an explicit rate-limit rejection. A 5xx response can occur after
  // provider-side work has started, so retrying it could duplicate a billable run.
  return Number(status) === 429 && Number(attempts) < Number(maxAttempts);
}

export function providerOutcomeUnknown(status) {
  return Number(status) >= 500;
}

function publicTask(row, includeResult = false) {
  if (!row) return null;
  return {
    id: row.id, idempotencyKey: row.idempotency_key, type: row.type, status: row.status,
    attempts: row.attempts, maxAttempts: row.max_attempts,
    createdAt: row.created_at, updatedAt: row.updated_at,
    runAfter: row.run_after, leaseUntil: row.lease_until,
    providerStatus: row.provider_status,
    result: includeResult ? row.result : null, contentType: row.content_type,
    error: row.error, outcomeUnknown: !!row.outcome_unknown
  };
}

/**
 * Persistent, personal-use task executor. The SQLite database and alarm survive
 * browser closure and Worker instance eviction. This class is intentionally
 * single-tenant until real per-user authentication and authorization exist.
 */
export class WritheonTaskQueue {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.sql = ctx.storage.sql;
    ctx.blockConcurrencyWhile(async () => {
      this.sql.exec(`
        CREATE TABLE IF NOT EXISTS tasks (
          id TEXT PRIMARY KEY,
          idempotency_key TEXT NOT NULL UNIQUE,
          type TEXT NOT NULL,
          payload TEXT NOT NULL,
          status TEXT NOT NULL,
          attempts INTEGER NOT NULL DEFAULT 0,
          max_attempts INTEGER NOT NULL DEFAULT 3,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL,
          run_after INTEGER NOT NULL,
          lease_until INTEGER,
          provider_status INTEGER,
          result TEXT,
          content_type TEXT,
          error TEXT,
          outcome_unknown INTEGER NOT NULL DEFAULT 0
        );
        CREATE INDEX IF NOT EXISTS tasks_ready_idx ON tasks(status, run_after, created_at);
        CREATE TABLE IF NOT EXISTS push_subscriptions (
          id TEXT PRIMARY KEY, endpoint TEXT NOT NULL UNIQUE, p256dh TEXT NOT NULL,
          auth TEXT NOT NULL, expiration_time INTEGER, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS push_outbox (
          id TEXT PRIMARY KEY, task_id TEXT NOT NULL, task_status TEXT NOT NULL, created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS push_deliveries (
          id TEXT PRIMARY KEY, event_id TEXT NOT NULL, subscription_id TEXT NOT NULL,
          status TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, next_at INTEGER NOT NULL,
          last_error TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL,
          UNIQUE(event_id, subscription_id)
        );
        CREATE INDEX IF NOT EXISTS push_deliveries_ready_idx ON push_deliveries(status, next_at);
      `);
    });
  }

  row(id) {
    return this.sql.exec('SELECT * FROM tasks WHERE id = ?', id).toArray()[0] || null;
  }

  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const now = Date.now();

    if (path === '/push/status' && request.method === 'GET') {
      const subscriptions = this.sql.exec('SELECT COUNT(*) AS total FROM push_subscriptions').toArray()[0]?.total || 0;
      const deliveries = this.sql.exec('SELECT status,COUNT(*) AS total FROM push_deliveries GROUP BY status').toArray().reduce((result,row)=>{result[row.status]=row.total;return result;},{});
      return json({ configured:await hasValidVapidConfiguration(this.env), subscriptions, deliveries },200);
    }
    if (path === '/push/subscriptions' && request.method === 'GET') {
      const rows = this.sql.exec('SELECT id,expiration_time,created_at,updated_at FROM push_subscriptions ORDER BY created_at DESC').toArray();
      return json({ subscriptions: rows.map(row => ({ id:row.id, expirationTime:row.expiration_time, createdAt:row.created_at, updatedAt:row.updated_at })) }, 200);
    }
    if (path === '/push/subscriptions' && request.method === 'POST') {
      let body;
      try { body = await request.json(); } catch { return json({ error:{ message:'Push subscription must be valid JSON.' } },400); }
      let subscription;
      try { subscription = validatePushSubscription(body); } catch (error) { return json({ error:{ message:error.message } },400); }
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(subscription.endpoint)));
      const id = Array.from(digest.slice(0,16), byte => byte.toString(16).padStart(2,'0')).join('');
      this.sql.exec("UPDATE push_deliveries SET status='expired',last_error='Subscription expired.',updated_at=? WHERE subscription_id IN (SELECT id FROM push_subscriptions WHERE expiration_time IS NOT NULL AND expiration_time<=?) AND status IN ('pending','retry','blocked')",now,now);
      this.sql.exec('DELETE FROM push_subscriptions WHERE expiration_time IS NOT NULL AND expiration_time <= ?',now);
      const count = this.sql.exec('SELECT COUNT(*) AS total FROM push_subscriptions').toArray()[0]?.total || 0;
      const exists = this.sql.exec('SELECT id FROM push_subscriptions WHERE id=?',id).toArray()[0];
      if (!exists && count >= 5) return json({ error:{ message:'This personal Writheon deployment supports up to five push devices.' } },429);
      this.sql.exec('INSERT INTO push_subscriptions (id,endpoint,p256dh,auth,expiration_time,created_at,updated_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET endpoint=excluded.endpoint,p256dh=excluded.p256dh,auth=excluded.auth,expiration_time=excluded.expiration_time,updated_at=excluded.updated_at', id,subscription.endpoint,subscription.keys.p256dh,subscription.keys.auth,subscription.expirationTime,now,now);
      this.sql.exec("UPDATE push_deliveries SET status='pending',next_at=?,last_error=NULL,updated_at=? WHERE subscription_id=? AND status='blocked'",now,now,id);
      await this.scheduleNext();
      return json({ subscription:{ id, expirationTime:subscription.expirationTime }, registered:true },201);
    }
    const deleteSubscription = path.match(/^\/push\/subscriptions\/([a-f0-9]{32})$/);
    if (deleteSubscription && request.method === 'DELETE') {
      this.sql.exec('DELETE FROM push_subscriptions WHERE id=?',deleteSubscription[1]);
      this.sql.exec("UPDATE push_deliveries SET status='expired',updated_at=?,last_error='Subscription removed by user.' WHERE subscription_id=? AND status IN ('pending','blocked','retry')",now,deleteSubscription[1]);
      await this.scheduleNext();
      return json({ removed:true },200);
    }

    if (path === '/' && request.method === 'GET') {
      const rows = this.sql.exec('SELECT * FROM tasks ORDER BY created_at DESC LIMIT ?', MAX_TASKS_PER_LIST).toArray();
      return json({ tasks: rows.map(publicTask) }, 200);
    }

    if (path === '/' && request.method === 'POST') {
      let body;
      try { body = await request.json(); } catch { return json({ error: { message: 'Task request must be valid JSON.' } }, 400); }
      const error = validateTaskSubmission(body);
      if (error) return json({ error: { message: error } }, 400);
      const id = crypto.randomUUID();
      const maxAttempts = body.maxAttempts === undefined ? 3 : Number(body.maxAttempts);
      const delayMs = body.delayMs === undefined ? 0 : Number(body.delayMs);
      this.sql.exec(
        'INSERT OR IGNORE INTO tasks (id,idempotency_key,type,payload,status,attempts,max_attempts,created_at,updated_at,run_after) VALUES (?,?,?,?,?,?,?,?,?,?)',
        id, body.idempotencyKey, body.type, JSON.stringify(body.payload), 'queued', 0, maxAttempts, now, now, now + delayMs
      );
      this.sql.exec("DELETE FROM tasks WHERE status IN ('completed','failed','cancelled') AND updated_at < ?", now - TASK_RETENTION_MS);
      const saved = this.sql.exec('SELECT * FROM tasks WHERE idempotency_key = ?', body.idempotencyKey).toArray()[0];
      if (!saved) return json({ error: { message: 'Task could not be persisted.' } }, 503);
      if (saved.id !== id) { await this.scheduleNext(); return json({ task: publicTask(saved), deduplicated: true }, 200); }
      await this.ctx.storage.setAlarm(now + Math.max(1, delayMs));
      return json({ task: publicTask(saved), deduplicated: false }, 202);
    }

    const byKey = path.match(/^\/by-key\/([A-Za-z0-9._:-]{8,128})$/);
    if (byKey && request.method === 'GET') {
      const row = this.sql.exec('SELECT * FROM tasks WHERE idempotency_key = ?', byKey[1]).toArray()[0];
      return row ? json({ task: publicTask(row, true) }, 200) : json({ error: { message: 'Task not found.' } }, 404);
    }

    const cancel = path.match(/^\/([A-Za-z0-9-]{8,64})\/cancel$/);
    if (cancel && request.method === 'POST') {
      this.sql.exec("UPDATE tasks SET status='cancelled',updated_at=?,error='Cancelled before execution.' WHERE id=? AND status='queued'", now, cancel[1]);
      const row = this.row(cancel[1]);
      if (!row) return json({ error: { message: 'Task not found.' } }, 404);
      if (row.status !== 'cancelled') return json({ task: publicTask(row), error: { message: 'Only queued tasks can be cancelled. A running provider request cannot be cancelled in this release.' } }, 409);
      await this.reconcileTerminalNotifications();
      await this.scheduleNext();
      return json({ task: publicTask(row) }, 200);
    }

    const match = path.match(/^\/([A-Za-z0-9-]{8,64})$/);
    if (match && request.method === 'GET') {
      const row = this.row(match[1]);
      return row ? json({ task: publicTask(row, true) }, 200) : json({ error: { message: 'Task not found.' } }, 404);
    }
    return json({ error: { message: 'Unknown task route or method.' } }, 404);
  }

  async reconcileTerminalNotifications() {
    const now = Date.now();
    const terminal = this.sql.exec("SELECT t.id,t.status FROM tasks t LEFT JOIN push_outbox o ON o.id=('task:'||t.id||':'||t.status) WHERE t.status IN ('completed','failed','cancelled') AND o.id IS NULL LIMIT 100").toArray();
    for (const task of terminal) {
      const eventId = 'task:' + task.id + ':' + task.status;
      this.sql.exec('INSERT OR IGNORE INTO push_outbox (id,task_id,task_status,created_at) VALUES (?,?,?,?)',eventId,task.id,task.status,now);
    }
    // Repair a crash between outbox insertion and delivery fan-out, but never
    // send historical events to devices registered after the event was created.
    this.sql.exec("INSERT OR IGNORE INTO push_deliveries (id,event_id,subscription_id,status,attempts,next_at,created_at,updated_at) SELECT o.id || ':' || s.id,o.id,s.id,'pending',0,?,?,? FROM push_outbox o JOIN push_subscriptions s ON s.created_at<=o.created_at LEFT JOIN push_deliveries d ON d.event_id=o.id AND d.subscription_id=s.id WHERE d.id IS NULL",now,now,now);
    this.sql.exec('DELETE FROM push_deliveries WHERE created_at < ?',now-TASK_RETENTION_MS);
    this.sql.exec('DELETE FROM push_outbox WHERE created_at < ?',now-TASK_RETENTION_MS);
    this.sql.exec("UPDATE push_deliveries SET status='expired',last_error='Subscription expired.',updated_at=? WHERE subscription_id IN (SELECT id FROM push_subscriptions WHERE expiration_time IS NOT NULL AND expiration_time<=?) AND status IN ('pending','retry','blocked')",now,now);
    this.sql.exec('DELETE FROM push_subscriptions WHERE expiration_time IS NOT NULL AND expiration_time <= ?',now);
  }

  async scheduleNext() {
    const taskNext = this.sql.exec("SELECT MIN(CASE WHEN status='queued' THEN run_after WHEN status='running' THEN lease_until END) AS next_at FROM tasks WHERE status IN ('queued','running')").toArray()[0]?.next_at;
    const pushNext = this.sql.exec("SELECT MIN(next_at) AS next_at FROM push_deliveries WHERE status IN ('pending','retry')").toArray()[0]?.next_at;
    const candidates = [taskNext,pushNext].filter(value => value !== null && value !== undefined).map(Number);
    if (candidates.length) await this.ctx.storage.setAlarm(Math.max(Date.now() + 1,Math.min(...candidates)));
    else await this.ctx.storage.deleteAlarm();
  }

  async processPushOutbox() {
    const now = Date.now();
    const pending = this.sql.exec("SELECT d.*,o.task_status,s.endpoint,s.p256dh,s.auth,s.expiration_time FROM push_deliveries d JOIN push_outbox o ON o.id=d.event_id JOIN push_subscriptions s ON s.id=d.subscription_id WHERE d.status IN ('pending','retry') AND d.next_at<=? ORDER BY d.created_at LIMIT 5",now).toArray();
    if (!pending.length) return;
    const vapid = { publicKey:this.env.VAPID_PUBLIC_KEY, privateKeyPkcs8:this.env.VAPID_PRIVATE_KEY, subject:this.env.VAPID_SUBJECT };
    const configured = await hasValidVapidConfiguration(this.env);
    for (const delivery of pending) {
      if (!configured) {
        this.sql.exec("UPDATE push_deliveries SET status='blocked',last_error='VAPID secrets are not configured.',updated_at=? WHERE id=?",Date.now(),delivery.id);
        continue;
      }
      const subscription = { endpoint:delivery.endpoint, keys:{p256dh:delivery.p256dh,auth:delivery.auth}, expirationTime:delivery.expiration_time };
      const completed = delivery.task_status === 'completed';
      const cancelled = delivery.task_status === 'cancelled';
      const payload = { v:1,id:delivery.event_id,title:completed?'Writheon task finished':cancelled?'Writheon task cancelled':'Writheon task needs attention',body:completed?'A background task has finished. Open Writheon to review its result.':cancelled?'A background task was cancelled. Open Writheon to review its status.':'A background task could not complete. Open Writheon to review its status.',tag:delivery.event_id,url:'./' };
      try {
        const result = await sendWebPushNotification(subscription,JSON.stringify(payload),vapid);
        if (result.status >= 200 && result.status < 300) {
          this.sql.exec("UPDATE push_deliveries SET status='sent',attempts=attempts+1,last_error=NULL,updated_at=? WHERE id=?",Date.now(),delivery.id);
        } else if (result.status === 404 || result.status === 410) {
          this.sql.exec('DELETE FROM push_subscriptions WHERE id=?',delivery.subscription_id);
          this.sql.exec("UPDATE push_deliveries SET status='expired',attempts=attempts+1,last_error='Push service reports an expired subscription.',updated_at=? WHERE subscription_id=? AND status IN ('pending','retry','blocked')",Date.now(),delivery.subscription_id);
        } else {
          await this.recordPushFailure(delivery,result.status,'Push service returned HTTP '+result.status+'.');
        }
      } catch (error) {
        await this.recordPushFailure(delivery,0,'Push delivery could not be completed.');
      }
    }
  }

  async recordPushFailure(delivery,status,message) {
    const attempts = Number(delivery.attempts) + 1;
    const retryable = status === 0 || status === 429 || status >= 500;
    if (retryable && attempts < 5) {
      const delay = Math.min(60*60*1000,30000*Math.pow(2,attempts-1));
      this.sql.exec("UPDATE push_deliveries SET status='retry',attempts=?,next_at=?,last_error=?,updated_at=? WHERE id=?",attempts,Date.now()+delay,message,Date.now(),delivery.id);
    } else {
      this.sql.exec("UPDATE push_deliveries SET status='failed',attempts=?,last_error=?,updated_at=? WHERE id=?",attempts,message,Date.now(),delivery.id);
    }
  }

  async alarm(alarmInfo) {
    try {
      await this.processNextTask();
      await this.reconcileTerminalNotifications();
      await this.processPushOutbox();
      await this.scheduleNext();
    } catch (error) {
      // Task state remains durable; notification delivery is a separate retryable concern.
      await this.ctx.storage.setAlarm(Date.now() + 30000);
    }
  }

  async processNextTask() {
    const now = Date.now();
    // A Worker may disappear after the provider accepted a request but before
    // the result was committed. An expired running lease is therefore an
    // ambiguous provider outcome, not proof that it is safe to submit again.
    // Fail closed to avoid duplicate billable generations; the user can inspect
    // provider usage and explicitly create a new task if appropriate.
    this.sql.exec("UPDATE tasks SET status='failed',updated_at=?,lease_until=NULL,error='Execution lease expired; the provider may have processed this request. Check provider usage before manually retrying.',outcome_unknown=1 WHERE status='running' AND lease_until<=?", now, now);
    // Reconcile immediately after terminal-state writes so an alarm eviction
    // cannot leave a completed/failed task without its durable notification event.
    await this.reconcileTerminalNotifications();
    const row = this.sql.exec(
      "SELECT * FROM tasks WHERE status='queued' AND run_after<=? ORDER BY created_at ASC LIMIT 1",
      now
    ).toArray()[0];
    if (!row) { await this.scheduleNext(); return; }

    const leaseUntil = now + TASK_TIMEOUT_MS + 5000;
    this.sql.exec(
      "UPDATE tasks SET status='running',attempts=attempts+1,updated_at=?,lease_until=?,error=NULL WHERE id=? AND status='queued' AND run_after<=?",
      now, leaseUntil, row.id, now
    );
    const claimed = this.row(row.id);
    if (!claimed || claimed.status !== 'running' || claimed.lease_until !== leaseUntil) { await this.scheduleNext(); return; }

    // Keep a recovery alarm armed while the provider request is in flight.
    // If the Worker is evicted after submission, the expired lease is examined
    // later and marked outcome-unknown instead of being submitted a second time.
    await this.ctx.storage.setAlarm(leaseUntil);

    let response;
    let responseText = '';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TASK_TIMEOUT_MS);
    try {
      response = await fetch(GROQ_BASE + '/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + this.env.GROQ_API_KEY, 'Content-Type': 'application/json' },
        body: claimed.payload,
        signal: controller.signal
      });
      responseText = await response.text();
      if (new TextEncoder().encode(responseText).byteLength > MAX_BODY_BYTES) {
        responseText = '';
        response = { status: 502, ok: false };
      }
    } catch (error) {
      // A network timeout can occur after the provider accepted the request.
      // Do not retry automatically: that could duplicate a billable generation.
      this.sql.exec(
        "UPDATE tasks SET status='failed',updated_at=?,lease_until=NULL,error=?,outcome_unknown=1 WHERE id=? AND status='running'",
        Date.now(), 'Provider connection ended before the outcome could be confirmed. Check provider usage before manually submitting again.', claimed.id
      );
      await this.reconcileTerminalNotifications();
      await this.scheduleNext();
      return;
    } finally { clearTimeout(timeout); }

    const finishedAt = Date.now();
    if (response.ok) {
      this.sql.exec(
        "UPDATE tasks SET status='completed',updated_at=?,lease_until=NULL,provider_status=?,result=?,content_type=?,error=NULL,outcome_unknown=0 WHERE id=? AND status='running'",
        finishedAt, response.status, responseText, response.headers?.get('Content-Type') || 'application/json', claimed.id
      );
    } else {
      const retryable = shouldRetryProviderResponse(response.status, claimed.attempts, claimed.max_attempts);
      let providerMessage = 'AI provider returned HTTP ' + response.status + '.';
      try { const parsed = JSON.parse(responseText); providerMessage = String(parsed?.error?.message || providerMessage).slice(0, 1000); } catch {}
      if (retryable) {
        const nextAt = finishedAt + retryDelayMs(claimed.attempts);
        this.sql.exec(
          "UPDATE tasks SET status='queued',updated_at=?,run_after=?,lease_until=NULL,provider_status=?,error=? WHERE id=? AND status='running'",
          finishedAt, nextAt, response.status, providerMessage, claimed.id
        );
      } else {
        this.sql.exec(
          "UPDATE tasks SET status='failed',updated_at=?,lease_until=NULL,provider_status=?,error=?,outcome_unknown=? WHERE id=? AND status='running'",
          finishedAt, response.status, providerMessage, providerOutcomeUnknown(response.status) ? 1 : 0, claimed.id
        );
      }
    }
    await this.reconcileTerminalNotifications();
    await this.scheduleNext();
  }
}

export default {
  async fetch(request, env) {
    const origin = allowedOrigin(request, env);

    if (request.method === 'OPTIONS') {
      if (!origin) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (!origin) {
      return json({ error: { message: 'Origin not allowed. Set ALLOWED_ORIGINS to the exact Writheon HTTPS origin.' } }, 403);
    }

    if (!env.GROQ_API_KEY) {
      return json({ error: { message: 'Worker secret GROQ_API_KEY is not configured.' } }, 503, corsHeaders(origin));
    }
    if (!env.WRITHEON_GATEWAY_TOKEN) {
      return json({ error: { message: 'Worker secret WRITHEON_GATEWAY_TOKEN is not configured.' } }, 503, corsHeaders(origin));
    }
    if (request.headers.get('X-Writheon-Token') !== env.WRITHEON_GATEWAY_TOKEN) {
      return json({ error: { message: 'Invalid or missing Writheon gateway access token.' } }, 401, corsHeaders(origin));
    }

    const url = new URL(request.url);
    if (url.pathname === '/api/push/vapid-public-key' && request.method === 'GET') {
      if (!await hasValidVapidConfiguration(env)) {
        return json({ error:{ message:'Web Push configuration is incomplete or invalid. Check the VAPID public key, PKCS#8 private key and subject.' } },503,corsHeaders(origin));
      }
      return json({ publicKey:env.VAPID_PUBLIC_KEY, enabled:true },200,corsHeaders(origin));
    }
    if (url.pathname === '/api/push/status' || url.pathname === '/api/push/subscriptions' || url.pathname.startsWith('/api/push/subscriptions/')) {
      if (!env.TASK_QUEUE) return json({ error:{ message:'Persistent task storage is not configured.' } },503,corsHeaders(origin));
      if (!['GET','POST','DELETE'].includes(request.method)) return json({ error:{ message:'Method not allowed.' } },405,corsHeaders(origin));
      const subPath = url.pathname.slice('/api/push'.length) || '/';
      let body;
      if (request.method === 'POST') {
        const contentType = request.headers.get('Content-Type') || '';
        if (!/^application\/json(?:\s*;|$)/i.test(contentType)) return json({ error:{ message:'Content-Type must be application/json.' } },415,corsHeaders(origin));
        const raw = await request.text();
        if (new TextEncoder().encode(raw).byteLength > 12000) return json({ error:{ message:'Push subscription exceeds the 12 KB limit.' } },413,corsHeaders(origin));
        try { body = JSON.parse(raw); } catch { return json({ error:{ message:'Push subscription must be valid JSON.' } },400,corsHeaders(origin)); }
        try { validatePushSubscription(body); } catch (error) { return json({ error:{ message:error.message } },400,corsHeaders(origin)); }
      }
      const internal = new Request('https://task-queue.internal/push'+subPath,{method:request.method,headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
      const stub = env.TASK_QUEUE.get(env.TASK_QUEUE.idFromName('writheon-personal-task-queue'));
      const result = await stub.fetch(internal);
      const responseHeaders = new Headers(result.headers);
      for (const [key,value] of Object.entries(corsHeaders(origin))) responseHeaders.set(key,value);
      responseHeaders.set('Cache-Control','no-store');
      return new Response(result.body,{status:result.status,headers:responseHeaders});
    }

    if (url.pathname === '/api/tasks' || url.pathname.startsWith('/api/tasks/')) {
      if (!env.TASK_QUEUE) return json({ error: { message: 'Persistent task storage is not configured. Add the TASK_QUEUE Durable Object binding and deploy its migration.' } }, 503, corsHeaders(origin));
      if (!['GET','POST'].includes(request.method)) return json({ error: { message: 'Method not allowed.' } }, 405, corsHeaders(origin));
      const taskPath = url.pathname.slice('/api/tasks'.length) || '/';
      let internalRequest;
      if (request.method === 'POST') {
        const contentType = request.headers.get('Content-Type') || '';
        if (!/^application\/json(?:\s*;|$)/i.test(contentType)) return json({ error: { message: 'Content-Type must be application/json.' } }, 415, corsHeaders(origin));
        const raw = await request.text();
        if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return json({ error: { message: 'Task request exceeds the 900 KB limit.' } }, 413, corsHeaders(origin));
        if (taskPath === '/') {
          let taskBody;
          try { taskBody = JSON.parse(raw); } catch { return json({ error: { message: 'Task request must be valid JSON.' } }, 400, corsHeaders(origin)); }
          const taskError = validateTaskSubmission(taskBody);
          if (taskError) return json({ error: { message: taskError } }, 400, corsHeaders(origin));
        }
        internalRequest = new Request('https://task-queue.internal' + taskPath, { method:'POST', headers:{'Content-Type':'application/json'}, body:raw });
      } else {
        internalRequest = new Request('https://task-queue.internal' + taskPath, { method:'GET' });
      }
      const id = env.TASK_QUEUE.idFromName('writheon-personal-task-queue');
      const stub = env.TASK_QUEUE.get(id);
      const result = await stub.fetch(internalRequest);
      const headers = new Headers(result.headers);
      for (const [key,value] of Object.entries(corsHeaders(origin))) headers.set(key,value);
      headers.set('Cache-Control','no-store');
      return new Response(result.body,{status:result.status,headers});
    }

    const prefix = '/api/groq';
    if (!url.pathname.startsWith(prefix + '/')) {
      return json({ error: { message: 'Unknown gateway route.' } }, 404, corsHeaders(origin));
    }

    const path = url.pathname.slice(prefix.length);
    const transcriptionPath = '/openai/v1/audio/transcriptions';
    const isTranscription = path === transcriptionPath;
    if (!['/openai/v1/models', '/openai/v1/chat/completions', transcriptionPath].includes(path)) {
      return json({ error: { message: 'This gateway route is not enabled.' } }, 404, corsHeaders(origin));
    }
    if ((path.endsWith('/models') && request.method !== 'GET') ||
        ((path.endsWith('/chat/completions') || isTranscription) && request.method !== 'POST')) {
      return json({ error: { message: 'Method not allowed.' } }, 405, corsHeaders(origin));
    }

    let body;
    let upstreamBody;
    if (isTranscription) {
      const contentType = request.headers.get('Content-Type') || '';
      if (!/^multipart\\/form-data(?:\\s*;|$)/i.test(contentType)) {
        return json({ error: { message: 'Audio transcription requires multipart/form-data.' } }, 415, corsHeaders(origin));
      }
      const length = Number(request.headers.get('Content-Length') || 0);
      if (Number.isFinite(length) && length > 10 * 1024 * 1024) {
        return json({ error: { message: 'Audio upload exceeds the 10 MB limit.' } }, 413, corsHeaders(origin));
      }
      let incoming;
      try { incoming = await request.formData(); }
      catch { return json({ error: { message: 'Audio upload must be a valid multipart form.' } }, 400, corsHeaders(origin)); }
      const file = incoming.get('file');
      if (!(file instanceof File) || file.size < 1) {
        return json({ error: { message: 'Choose a non-empty audio recording before transcription.' } }, 400, corsHeaders(origin));
      }
      if (file.size > 9 * 1024 * 1024) {
        return json({ error: { message: 'Audio file exceeds the 9 MB file limit.' } }, 413, corsHeaders(origin));
      }
      const mime = String(file.type || '').toLowerCase();
      if (!['audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/mp3','audio/wav','audio/x-wav','audio/flac'].includes(mime) &&
          !/\\.(webm|ogg|mp4|m4a|mp3|mpeg|mpga|wav|flac)$/i.test(file.name || '')) {
        return json({ error: { message: 'Unsupported audio format. Record WebM or use MP3, MP4/M4A, OGG, WAV or FLAC.' } }, 415, corsHeaders(origin));
      }
      const model = String(incoming.get('model') || 'whisper-large-v3-turbo');
      if (!['whisper-large-v3-turbo','whisper-large-v3'].includes(model)) {
        return json({ error: { message: 'Choose whisper-large-v3-turbo or whisper-large-v3.' } }, 400, corsHeaders(origin));
      }
      const language = String(incoming.get('language') || '');
      if (language && !/^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(language)) {
        return json({ error: { message: 'Language must be a short language code such as en or en-US.' } }, 400, corsHeaders(origin));
      }
      const prompt = String(incoming.get('prompt') || '');
      if (prompt.length > 1000) return json({ error: { message: 'Transcription prompt exceeds the 1,000 character limit.' } }, 400, corsHeaders(origin));
      upstreamBody = new FormData();
      upstreamBody.append('file', file, file.name || 'writheon-recording.webm');
      upstreamBody.append('model', model);
      upstreamBody.append('response_format', 'json');
      if (language) upstreamBody.append('language', language);
      if (prompt) upstreamBody.append('prompt', prompt);
    } else if (request.method === 'POST') {
      const contentType = request.headers.get('Content-Type') || '';
      if (!/^application\\/json(?:\\s*;|$)/i.test(contentType)) {
        return json({ error: { message: 'Content-Type must be application/json.' } }, 415, corsHeaders(origin));
      }
      const length = Number(request.headers.get('Content-Length') || 0);
      if (Number.isFinite(length) && length > MAX_BODY_BYTES) {
        return json({ error: { message: 'Request body exceeds the gateway 900 KB limit.' } }, 413, corsHeaders(origin));
      }
      const raw = await request.text();
      if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
        return json({ error: { message: 'Request body exceeds the gateway 900 KB limit.' } }, 413, corsHeaders(origin));
      }
      try { body = JSON.parse(raw); }
      catch { return json({ error: { message: 'Request body must be valid JSON.' } }, 400, corsHeaders(origin)); }
      const validationError = validChatBody(body);
      if (validationError) return json({ error: { message: validationError } }, 400, corsHeaders(origin));
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort('upstream timeout'), UPSTREAM_TIMEOUT_MS);
    let upstream;
    try {
      upstream = await fetch(GROQ_BASE + path, {
        method: request.method,
        headers: {
          'Authorization': 'Bearer ' + env.GROQ_API_KEY,
          ...(body ? { 'Content-Type': 'application/json' } : {})
        },
        body: isTranscription ? upstreamBody : (body ? JSON.stringify(body) : undefined),
        signal: controller.signal
      });
    } catch (error) {
      const timedOut = error?.name === 'AbortError' || controller.signal.aborted;
      return json({ error: { message: timedOut ? 'The AI provider did not respond before the gateway timeout. Please retry.' : 'The AI provider could not be reached. Please retry.' } }, 504, corsHeaders(origin));
    } finally {
      clearTimeout(timeout);
    }

    const headers = new Headers(corsHeaders(origin));
    headers.set('Content-Type', upstream.headers.get('Content-Type') || 'application/json');
    headers.set('Cache-Control', 'no-store');
    headers.set('X-Content-Type-Options', 'nosniff');
    for (const h of [
      'Retry-After',
      'X-RateLimit-Limit-Requests',
      'X-RateLimit-Remaining-Requests',
      'X-RateLimit-Reset-Requests',
      'X-RateLimit-Limit-Tokens',
      'X-RateLimit-Remaining-Tokens',
      'X-RateLimit-Reset-Tokens'
    ]) {
      const value = upstream.headers.get(h);
      if (value) headers.set(h, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers });
  }
};
