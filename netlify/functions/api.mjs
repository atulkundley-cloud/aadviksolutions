// Unified Netlify Functions bridge that runs all existing Vercel-style api/*.js handlers
// without duplicating business logic or breaking Vercel compatibility.

import aiChat from '../../api/ai/chat.js';
import aiConfig from '../../api/ai/config.js';
import aiTts from '../../api/ai/tts.js';
import automateAdmin from '../../api/automate/admin.js';
import automateSaas from '../../api/automate/saas.js';
import googleReviewsAiReply from '../../api/google-reviews/ai-reply.js';
import googleReviewsReply from '../../api/google-reviews/reply.js';
import googleReviewsSync from '../../api/google-reviews/sync.js';
import webhooksWhatsapp from '../../api/webhooks/whatsapp.js';
import whatsappSend from '../../api/whatsapp/send.js';
import whatsappStatus from '../../api/whatsapp/status.js';
import aggregatorsIndex from '../../api/aggregators/index.js';

const ROUTES = {
  'ai/chat': aiChat,
  'ai/config': aiConfig,
  'ai/tts': aiTts,
  'automate/admin': automateAdmin,
  'automate/saas': automateSaas,
  'google-reviews/ai-reply': googleReviewsAiReply,
  'google-reviews/reply': googleReviewsReply,
  'google-reviews/sync': googleReviewsSync,
  'webhooks/whatsapp': webhooksWhatsapp,
  'whatsapp/send': whatsappSend,
  'whatsapp/status': whatsappStatus,
  'aggregators': aggregatorsIndex,
  'aggregators/index': aggregatorsIndex,
};

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: '',
    ended: false,
    setHeader(key, value) {
      this.headers[key] = String(value);
      return this;
    },
    getHeader(key) {
      const target = String(key).toLowerCase();
      for (const [k, v] of Object.entries(this.headers)) {
        if (k.toLowerCase() === target) return v;
      }
      return undefined;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.setHeader('Content-Type', 'application/json');
      this.body = JSON.stringify(data);
      this.ended = true;
      return this;
    },
    send(data) {
      if (Buffer.isBuffer(data) || data instanceof Uint8Array) {
        this.body = data;
      } else if (typeof data === 'object' && data !== null) {
        this.setHeader('Content-Type', 'application/json');
        this.body = JSON.stringify(data);
      } else {
        this.body = data == null ? '' : String(data);
      }
      this.ended = true;
      return this;
    },
    end(data) {
      if (data !== undefined) {
        this.send(data);
      } else {
        this.ended = true;
      }
      return this;
    },
  };
  return res;
}

export default async function handler(request) {
  const url = new URL(request.url);
  let routeKey = url.pathname
    .replace(/^\/\.netlify\/functions\/api\/?/, '')
    .replace(/^\/api\/?/, '')
    .replace(/\/+$/, '');

  const fn = ROUTES[routeKey];
  if (!fn) {
    return new Response(
      JSON.stringify({ error: `API route not found: /api/${routeKey}` }),
      { status: 404, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Parse query params
  const query = {};
  for (const [k, v] of url.searchParams.entries()) {
    query[k] = v;
  }

  // Read request headers in lowercase map (Node http style)
  const headers = {};
  request.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });

  // Read raw & parsed body for POST/PUT/PATCH
  let rawBody = '';
  let parsedBody = undefined;
  const method = request.method.toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    rawBody = await request.text();
    const ct = headers['content-type'] || '';
    if (rawBody && ct.includes('application/json')) {
      try {
        parsedBody = JSON.parse(rawBody);
      } catch {
        parsedBody = rawBody;
      }
    } else if (rawBody) {
      parsedBody = rawBody;
    }
  }

  const req = {
    method,
    url: url.pathname + url.search,
    headers,
    query,
    // Keep webhook body as exact raw string so Meta HMAC SHA-256 signature verification matches byte-for-byte
    body: routeKey === 'webhooks/whatsapp' ? rawBody : parsedBody,
    rawBody,
  };

  const res = createMockRes();

  try {
    await fn(req, res);
  } catch (err) {
    console.error(`[netlify-api] Error in /api/${routeKey}:`, err);
    return new Response(
      JSON.stringify({ error: err?.message || 'Internal Server Error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  return new Response(res.body, {
    status: res.statusCode || 200,
    headers: res.headers,
  });
}
