// Writheon 1.6.0 — personal-use Groq gateway for Cloudflare Workers.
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

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Vary': 'Origin',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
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
    const prefix = '/api/groq';
    if (!url.pathname.startsWith(prefix + '/')) {
      return json({ error: { message: 'Unknown gateway route.' } }, 404, corsHeaders(origin));
    }

    const path = url.pathname.slice(prefix.length);
    if (!['/openai/v1/models', '/openai/v1/chat/completions'].includes(path)) {
      return json({ error: { message: 'This gateway route is not enabled.' } }, 404, corsHeaders(origin));
    }
    if ((path.endsWith('/models') && request.method !== 'GET') ||
        (path.endsWith('/chat/completions') && request.method !== 'POST')) {
      return json({ error: { message: 'Method not allowed.' } }, 405, corsHeaders(origin));
    }

    let body;
    if (request.method === 'POST') {
      const contentType = request.headers.get('Content-Type') || '';
      if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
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
      try {
        body = JSON.parse(raw);
      } catch {
        return json({ error: { message: 'Request body must be valid JSON.' } }, 400, corsHeaders(origin));
      }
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
        body: body ? JSON.stringify(body) : undefined,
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
