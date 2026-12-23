
// Writheon 1.4.0 — server-side Groq API gateway for Cloudflare Workers.
// Required Worker secrets/variables:
//   GROQ_API_KEY (secret): your Groq API key
//   ALLOWED_ORIGINS (plain text): comma-separated exact HTTPS origins hosting Writheon.

const GROQ_BASE = 'https://api.groq.com';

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
      ...cors
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = allowedOrigin(request, env);

    if (request.method === 'OPTIONS') {
      if (!origin) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin)
      });
    }

    if (!origin) {
      return json({
        error: {
          message: 'Origin not allowed. Set ALLOWED_ORIGINS to the exact Writheon HTTPS origin.'
        }
      }, 403);
    }

    if (!env.GROQ_API_KEY) {
      return json({
        error: {
          message: 'Worker secret GROQ_API_KEY is not configured.'
        }
      }, 503, corsHeaders(origin));
    }

    if (!env.WRITHEON_GATEWAY_TOKEN) {
      return json({
        error: {
          message: 'Worker secret WRITHEON_GATEWAY_TOKEN is not configured.'
        }
      }, 503, corsHeaders(origin));
    }

    if (request.headers.get('X-Writheon-Token') !== env.WRITHEON_GATEWAY_TOKEN) {
      return json({
        error: {
          message: 'Invalid or missing Writheon gateway access token.'
        }
      }, 401, corsHeaders(origin));
    }

    const url = new URL(request.url);
    const prefix = '/api/groq';

    if (!url.pathname.startsWith(prefix + '/')) {
      return json({
        error: { message: 'Unknown gateway route.' }
      }, 404, corsHeaders(origin));
    }

    const path = url.pathname.slice(prefix.length);

    if (!['/openai/v1/models', '/openai/v1/chat/completions'].includes(path)) {
      return json({
        error: { message: 'This gateway route is not enabled.' }
      }, 404, corsHeaders(origin));
    }

    if (
      (path.endsWith('/models') && request.method !== 'GET') ||
      (path.endsWith('/chat/completions') && request.method !== 'POST')
    ) {
      return json({
        error: { message: 'Method not allowed.' }
      }, 405, corsHeaders(origin));
    }

    let body;

    if (request.method === 'POST') {
      const length = Number(request.headers.get('Content-Length') || 0);

      if (length > 900000) {
        return json({
          error: { message: 'Request body exceeds the gateway 900 KB limit.' }
        }, 413, corsHeaders(origin));
      }

      const raw = await request.text();

      if (raw.length > 900000) {
        return json({
          error: { message: 'Request body exceeds the gateway 900 KB limit.' }
        }, 413, corsHeaders(origin));
      }

      try {
        body = JSON.parse(raw);
      } catch {
        return json({
          error: { message: 'Request body must be valid JSON.' }
        }, 400, corsHeaders(origin));
      }

      if (!body || typeof body.model !== 'string' || !Array.isArray(body.messages)) {
        return json({
          error: { message: 'Chat request must include model and messages.' }
        }, 400, corsHeaders(origin));
      }

      if (body.stream === true) {
        return json({
          error: { message: 'Streaming is not enabled in this gateway release.' }
        }, 400, corsHeaders(origin));
      }
    }

    const upstream = await fetch(GROQ_BASE + path, {
      method: request.method,
      headers: {
        'Authorization': 'Bearer ' + env.GROQ_API_KEY,
        ...(body ? { 'Content-Type': 'application/json' } : {})
      },
      body: body ? JSON.stringify(body) : undefined
    });

    const headers = new Headers(corsHeaders(origin));

    headers.set(
      'Content-Type',
      upstream.headers.get('Content-Type') || 'application/json'
    );

    headers.set('Cache-Control', 'no-store');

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

    return new Response(upstream.body, {
      status: upstream.status,
      headers
    });
  }
};
