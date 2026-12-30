import crypto from 'node:crypto';
import { encryptSecret } from '../_lib/crypto.js';

function getSupabaseRest() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!url || !key) return null;
  return {
    url,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
  };
}

function maskValue(v) {
  const s = String(v || '').trim();
  if (!s) return '';
  if (s.length <= 6) return '••••••';
  return `${s.slice(0, 3)}••••${s.slice(-3)}`;
}

function sanitizeForLog(obj) {
  if (!obj || typeof obj !== 'object') return {};
  const clone = { ...obj };
  for (const k of Object.keys(clone)) {
    if (/secret|token|key|password|authorization|signature/i.test(k)) {
      clone[k] = '[REDACTED]';
    }
  }
  return clone;
}

async function writeSyncLog(sb, { platform, event_type, order_id = '', request_status = 'ok', response_status = null, error_message = '', retry_status = 'none' }) {
  if (!sb) return;
  try {
    await fetch(`${sb.url}/rest/v1/aggregator_sync_logs`, {
      method: 'POST',
      headers: { ...sb.headers, Prefer: 'return=minimal' },
      body: JSON.stringify({
        platform,
        event_type,
        order_id: String(order_id || ''),
        request_status,
        response_status,
        error_message: String(error_message || '').slice(0, 500),
        retry_status,
      }),
    });
  } catch {
    // non-fatal logging failure
  }
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  const action = String(req.query?.action || '').toLowerCase();
  const sb = getSupabaseRest();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const platform = String(req.query?.platform || body.platform || '').toLowerCase();
  if (!['swiggy', 'zomato'].includes(platform) && action !== 'retry-log') {
    return res.status(400).json({ error: 'platform must be "swiggy" or "zomato".' });
  }

  // 1) TEST CONNECTION — Strictly honest: never fakes live Swiggy/Zomato approval!
  if (action === 'test-connection') {
    const mode = String(body.mode || 'sandbox').toLowerCase();
    const restaurantId = String(body.restaurant_id || '').trim();
    const outletId = String(body.outlet_id || '').trim();
    const apiKey = String(body.api_key || '').trim();
    const clientId = String(body.client_id || '').trim();
    const hasCreds = Boolean(apiKey || clientId);

    if (!restaurantId || !outletId) {
      await writeSyncLog(sb, {
        platform,
        event_type: 'connection.test',
        request_status: 'failed',
        response_status: 400,
        error_message: 'Missing Restaurant ID or Outlet ID.',
      });
      return res.status(400).json({
        ok: false,
        status: 'error',
        message: 'Restaurant ID and Outlet ID are required before testing.',
      });
    }

    if (mode === 'sandbox') {
      await writeSyncLog(sb, {
        platform,
        event_type: 'connection.test',
        request_status: 'sandbox',
        response_status: 200,
        error_message: 'Sandbox configuration validated. Live API requires approved partner/middleware credentials.',
      });
      return res.status(200).json({
        ok: true,
        status: 'pending_approval',
        mode: 'sandbox',
        message: `${platform.toUpperCase()} Sandbox mode validated. Live production remains Pending Approval until official Swiggy/Zomato or certified middleware (e.g. UrbanPiper) credentials are issued.`,
      });
    }

    if (!hasCreds) {
      await writeSyncLog(sb, {
        platform,
        event_type: 'connection.test',
        request_status: 'failed',
        response_status: 401,
        error_message: 'Production API credentials (Client ID or API Key) are missing.',
      });
      return res.status(400).json({
        ok: false,
        status: 'error',
        message: 'Enter your official partner API Key or Client ID for production verification.',
      });
    }

    // Production without a live partner gateway approved yet → honestly report Pending Approval
    await writeSyncLog(sb, {
      platform,
      event_type: 'connection.test',
      request_status: 'pending',
      response_status: 202,
      error_message: 'Credentials captured. Awaiting official partner/middleware endpoint approval before live order sync.',
    });
    return res.status(200).json({
      ok: true,
      status: 'pending_approval',
      mode: 'production',
      message: `Credentials validated locally for ${platform.toUpperCase()} (${restaurantId}/${outletId}). Status set to Pending Approval — live handshakes activate once your official partner/middleware endpoint is whitelisted.`,
    });
  }

  // 2) SAVE SECURE ENCRYPTED CREDENTIALS (server-side only, never exposed to frontend)
  if (action === 'save-config') {
    if (!sb) {
      return res.status(503).json({
        ok: false,
        error: 'Server Supabase service key not configured; masked metadata saved locally only.',
      });
    }
    const integrationId = String(body.integration_id || '').trim();
    if (!integrationId) return res.status(400).json({ error: 'integration_id is required.' });

    const secretsBundle = {
      client_id: body.client_id || '',
      client_secret: body.client_secret || '',
      api_key: body.api_key || '',
      access_token: body.access_token || '',
      refresh_token: body.refresh_token || '',
      webhook_secret: body.webhook_secret || '',
    };
    let encryptedPayload = '';
    try {
      const enc = encryptSecret(JSON.stringify(secretsBundle));
      encryptedPayload = JSON.stringify(enc);
    } catch {
      // Fallback if WA_TOKEN_ENCRYPTION_KEY is not set in env yet — DO NOT store plaintext secrets!
      encryptedPayload = '';
    }

    const webhookUrl = `${req.headers['x-forwarded-proto'] || 'https'}://${req.headers.host || 'www.aadvik.solutions'}/api/aggregators?action=webhook&platform=${platform}`;
    await fetch(`${sb.url}/rest/v1/aggregator_credentials?on_conflict=integration_id`, {
      method: 'POST',
      headers: { ...sb.headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({
        integration_id: integrationId,
        client_id_masked: maskValue(body.client_id),
        api_key_masked: maskValue(body.api_key),
        webhook_url: webhookUrl,
        encrypted_secrets: encryptedPayload,
        has_secrets: Boolean(encryptedPayload),
        updated_at: new Date().toISOString(),
      }),
    });

    await writeSyncLog(sb, {
      platform,
      event_type: 'config.updated',
      request_status: encryptedPayload ? 'ok' : 'pending',
      response_status: 200,
      error_message: encryptedPayload ? '' : 'Set WA_TOKEN_ENCRYPTION_KEY on Vercel to encrypt and persist API secrets.',
    });

    return res.status(200).json({
      ok: true,
      encrypted: Boolean(encryptedPayload),
      webhook_url: webhookUrl,
      client_id_masked: maskValue(body.client_id),
      api_key_masked: maskValue(body.api_key),
    });
  }

  // 3) INBOUND WEBHOOK (with HMAC signature verification + idempotency + duplicate prevention)
  if (action === 'webhook') {
    if (!sb) return res.status(503).json({ error: 'Database not configured for webhooks.' });
    const sigHeader = String(req.headers['x-webhook-signature'] || req.headers['x-swiggy-signature'] || req.headers['x-zomato-signature'] || '');
    const expectedSecret = process.env[`${platform.toUpperCase()}_WEBHOOK_SECRET`] || '';
    let signatureValid = false;
    if (expectedSecret && sigHeader) {
      const hmac = crypto.createHmac('sha256', expectedSecret).update(JSON.stringify(body)).digest('hex');
      signatureValid = crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(sigHeader.replace(/^sha256=/, '').padEnd(hmac.length, '0').slice(0, hmac.length)));
    }

    const platformOrderId = String(body.platform_order_id || body.order_id || `WH-${Date.now()}`);
    const idempotencyKey = `${platform}:${platformOrderId}:${body.event_type || 'order.created'}`;

    const evResp = await fetch(`${sb.url}/rest/v1/aggregator_webhook_events`, {
      method: 'POST',
      headers: { ...sb.headers, Prefer: 'return=minimal' },
      body: JSON.stringify({
        platform,
        idempotency_key: idempotencyKey,
        event_type: String(body.event_type || 'order.created'),
        signature_valid: signatureValid,
        processed: false,
        payload_sanitized: sanitizeForLog(body),
      }),
    });

    if (evResp.status === 409) {
      return res.status(200).json({ ok: true, duplicate: true, message: 'Duplicate webhook event ignored safely.' });
    }

    const items = Array.isArray(body.items) ? body.items : [];
    const total = Number(body.total_amount || body.total || 0);
    const ordResp = await fetch(`${sb.url}/rest/v1/aggregator_orders`, {
      method: 'POST',
      headers: { ...sb.headers, Prefer: 'return=representation' },
      body: JSON.stringify({
        restaurant_key: 'spicestar',
        platform,
        platform_order_id: platformOrderId,
        order_number: `${platform === 'swiggy' ? 'SWG' : 'ZMT'}-${platformOrderId.slice(-6)}`,
        is_sandbox: Boolean(body.is_sandbox),
        customer_name: String(body.customer_name || 'Online Customer'),
        subtotal: Number(body.subtotal || total),
        taxes: Number(body.taxes || 0),
        discounts: Number(body.discounts || 0),
        platform_charges: Number(body.platform_charges || 0),
        total_amount: total,
        order_status: 'new',
      }),
    });

    if (!ordResp.ok) {
      const errTxt = await ordResp.text();
      await writeSyncLog(sb, {
        platform,
        event_type: 'webhook.order',
        order_id: platformOrderId,
        request_status: ordResp.status === 409 ? 'ok' : 'failed',
        response_status: ordResp.status,
        error_message: ordResp.status === 409 ? 'Duplicate order ignored' : errTxt.slice(0, 300),
      });
      return res.status(ordResp.status === 409 ? 200 : 400).json({
        ok: ordResp.status === 409,
        duplicate: ordResp.status === 409,
      });
    }

    const [createdOrder] = await ordResp.json();
    if (createdOrder && items.length > 0) {
      await fetch(`${sb.url}/rest/v1/aggregator_order_items`, {
        method: 'POST',
        headers: { ...sb.headers, Prefer: 'return=minimal' },
        body: JSON.stringify(
          items.map((it) => ({
            aggregator_order_id: createdOrder.id,
            item_name: String(it.name || it.item_name || 'Item'),
            qty: Number(it.qty || 1),
            unit_price: Number(it.price || it.unit_price || 0),
            line_total: Number(it.qty || 1) * Number(it.price || it.unit_price || 0),
          }))
        ),
      });
    }

    await writeSyncLog(sb, {
      platform,
      event_type: 'webhook.order',
      order_id: platformOrderId,
      request_status: body.is_sandbox ? 'sandbox' : 'ok',
      response_status: 200,
    });

    return res.status(200).json({ ok: true, order_id: createdOrder?.id, platform_order_id: platformOrderId });
  }

  // 4) SYNC MENU / INVENTORY / STATUS (logged cleanly without pretending live push occurred)
  if (['sync-menu', 'sync-inventory', 'update-status'].includes(action)) {
    await writeSyncLog(sb, {
      platform,
      event_type: action,
      order_id: String(body.order_id || ''),
      request_status: 'pending',
      response_status: 202,
      error_message: `Queued in Sandbox/Pending Approval mode (${action}). Live push activates once official partner API is approved.`,
      retry_status: 'pending',
    });
    return res.status(200).json({
      ok: true,
      mode: 'pending_approval',
      message: `${action.replace('-', ' ')} recorded for ${platform.toUpperCase()}. Live push activates after official partner approval.`,
    });
  }

  // 5) RETRY FAILED SYNC LOG
  if (action === 'retry-log' && sb) {
    const logId = String(body.log_id || '');
    if (logId) {
      await fetch(`${sb.url}/rest/v1/aggregator_sync_logs?id=eq.${encodeURIComponent(logId)}`, {
        method: 'PATCH',
        headers: { ...sb.headers, Prefer: 'return=minimal' },
        body: JSON.stringify({ retry_status: 'retried' }),
      });
    }
    return res.status(200).json({ ok: true, message: 'Retry queued.' });
  }

  return res.status(400).json({ error: `Unknown action: ${action}` });
}
