import crypto from 'node:crypto';
import { handleTenantMessages, lookupTenantByPhoneId } from '../_lib/tenantRouter.js';

// Disable Vercel's auto JSON body parser so HMAC-SHA256 verifies Meta's exact raw bytes
export const config = {
  api: {
    bodyParser: false,
  },
};

const GRAPH_VERSION = process.env.META_GRAPH_VERSION || 'v21.0';
const seenMessageIds = new Set();

async function saveMessageToSupabase(record) {
  // Prefer VITE_SUPABASE_URL so webhook always writes to the exact same project /admin reads from
  const supabaseUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!supabaseUrl || !serviceKey) {
    console.warn('Supabase inbox skipped: missing URL or SUPABASE_SERVICE_ROLE_KEY');
    return { saved: false, reason: 'missing_env' };
  }

  try {
    const resp = await fetch(`${supabaseUrl}/rest/v1/whatsapp_messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        'Content-Type': 'application/json',
        Prefer: 'resolution=ignore-duplicates,return=minimal',
      },
      body: JSON.stringify(record),
    });
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      console.error('Supabase inbox save HTTP error:', resp.status, supabaseUrl, errText);
      return { saved: false, status: resp.status, error: errText };
    }
    return { saved: true, status: resp.status };
  } catch (err) {
    console.error('Supabase inbox save exception:', err?.message || err);
    return { saved: false, error: err?.message || String(err) };
  }
}

function rememberMessageId(id) {
  if (!id) return false;
  if (seenMessageIds.has(id)) return true;
  seenMessageIds.add(id);
  if (seenMessageIds.size > 500) {
    const oldest = seenMessageIds.values().next().value;
    seenMessageIds.delete(oldest);
  }
  return false;
}

function timingSafeEqualStr(a, b) {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function readRawBody(req) {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (req.body && typeof req.body === 'object') {
    return JSON.stringify(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}

function verifySignature(rawBody, signatureHeader, appSecret) {
  if (!appSecret) return true; // Allows initial testing until META_APP_SECRET is added
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) return false;
  const expected =
    'sha256=' +
    crypto.createHmac('sha256', appSecret).update(rawBody, 'utf8').digest('hex');
  return timingSafeEqualStr(expected, signatureHeader);
}

async function sendMetaGraph(phoneNumberId, accessToken, payload) {
  if (!phoneNumberId || !accessToken) {
    return { sent: false, reason: 'META_ACCESS_TOKEN or META_PHONE_NUMBER_ID not configured' };
  }
  const url = `https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = await resp.json().catch(() => ({}));
  return { sent: resp.ok, status: resp.status, data };
}

function welcomeButtonsPayload(to) {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'interactive',
    interactive: {
      type: 'button',
      body: {
        text:
          'Namaste! Welcome to *Aadvik Solutions*.\n\n' +
          'Infinite solutions. One vision.\n\n' +
          'How can we help grow your business today?',
      },
      action: {
        buttons: [
          { type: 'reply', reply: { id: 'services', title: 'Our Services' } },
          { type: 'reply', reply: { id: 'health_check', title: 'Free Health Check' } },
          { type: 'reply', reply: { id: 'talk_team', title: 'Talk to Team' } },
        ],
      },
    },
  };
}

function textPayload(to, body) {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'text',
    text: { preview_url: true, body: String(body).slice(0, 4000) },
  };
}

async function generateAiReply(userText) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return (
      'Thank you for messaging *Aadvik Solutions*! Our team will respond shortly.\n\n' +
      'Explore:\n' +
      '• Business Health Check: https://www.aadvik.solutions/business-consulting\n' +
      '• WhatsApp Automation: https://www.aadvik.solutions/whatsapp-automation\n' +
      '• Get Your Website: https://www.aadvik.solutions/get-your-website'
    );
  }

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text:
                  'You are Aadvik Solutions official WhatsApp Business assistant (Raipur, Chhattisgarh, India). ' +
                  'Reply politely, concisely (2–4 short lines max, WhatsApp-friendly), in the SAME language the user writes (English, Hindi, or Hinglish). ' +
                  'Services: WhatsApp Business API & Automation (https://www.aadvik.solutions/whatsapp-automation), ' +
                  'Free Business Health Check & Consulting (https://www.aadvik.solutions/business-consulting), ' +
                  'Get Your Website Builder (https://www.aadvik.solutions/get-your-website), ' +
                  'Branding, Social Media, Graphic Design, Performance Marketing, Events, Outdoor Advertising, Printing. ' +
                  'Official support: +91 75662 45566 | aadviksolutionsraipur@gmail.com. Never invent pricing or guarantees.',
              },
            ],
          },
          contents: [{ role: 'user', parts: [{ text: String(userText).slice(0, 800) }] }],
          generationConfig: { maxOutputTokens: 280, temperature: 0.5 },
        }),
      }
    );
    const json = await resp.json();
    const reply = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (reply) return reply;
  } catch (err) {
    console.warn('Gemini WhatsApp reply error:', err?.message || err);
  }

  return (
    'Thank you for contacting *Aadvik Solutions*. Type *MENU* to view options, or visit https://www.aadvik.solutions'
  );
}

function buildReplyForMessage(msg) {
  let incomingText = '';
  let replyId = '';

  if (msg.type === 'text') {
    incomingText = msg.text?.body?.trim() || '';
  } else if (msg.type === 'interactive') {
    if (msg.interactive?.type === 'button_reply') {
      replyId = msg.interactive.button_reply?.id || '';
      incomingText = msg.interactive.button_reply?.title || '';
    } else if (msg.interactive?.type === 'list_reply') {
      replyId = msg.interactive.list_reply?.id || '';
      incomingText = msg.interactive.list_reply?.title || '';
    }
  }

  const lower = incomingText.toLowerCase();

  if (replyId === 'services') {
    return {
      kind: 'static',
      payload: textPayload(
        msg.from,
        '*Aadvik Solutions — Our Core Services:*\n\n' +
          '1. WhatsApp Automation & Official API\nhttps://www.aadvik.solutions/whatsapp-automation\n\n' +
          '2. Business Consulting & Free Health Check\nhttps://www.aadvik.solutions/business-consulting\n\n' +
          '3. Get Your Website (No-Code Builder)\nhttps://www.aadvik.solutions/get-your-website\n\n' +
          '4. Branding, Marketing, Design, Events & Print\nhttps://www.aadvik.solutions/services'
      ),
    };
  }

  if (replyId === 'health_check') {
    return {
      kind: 'static',
      payload: textPayload(
        msg.from,
        'Take your *Free Business Health Check* and get an instant 0–100 score & 30/60/90-day improvement roadmap:\n\n' +
          'https://www.aadvik.solutions/business-consulting/register'
      ),
    };
  }

  if (replyId === 'talk_team') {
    return {
      kind: 'static',
      payload: textPayload(
        msg.from,
        'Our team would love to assist you!\n\n' +
          'Phone / WhatsApp: +91 75662 45566\n' +
          'Email: aadviksolutionsraipur@gmail.com\n' +
          'Start a Project: https://www.aadvik.solutions/contact\n\n' +
          'Simply reply with your *Name* and *Requirement* and we will follow up shortly.'
      ),
    };
  }

  if (
    ['hi', 'hii', 'hello', 'hey', 'namaste', 'menu', 'start', 'help'].includes(lower) ||
    !incomingText
  ) {
    return { kind: 'static', payload: welcomeButtonsPayload(msg.from) };
  }

  if (['stop', 'unsubscribe', 'optout', 'opt out'].includes(lower)) {
    return {
      kind: 'static',
      payload: textPayload(
        msg.from,
        'You have been opted out of automated promotional messages from Aadvik Solutions. Send *START* anytime to re-subscribe.'
      ),
    };
  }

  return { kind: 'ai', text: incomingText };
}

export default async function handler(req, res) {
  // 1. Meta Webhook Verification (GET)
  if (req.method === 'GET') {
    const mode = req.query?.['hub.mode'];
    const token = req.query?.['hub.verify_token'];
    const challenge = req.query?.['hub.challenge'];
    const verifyToken = process.env.META_WEBHOOK_VERIFY_TOKEN || '';

    if (!verifyToken) {
      return res.status(503).json({
        ok: false,
        error: 'META_WEBHOOK_VERIFY_TOKEN is not configured on Vercel yet.',
      });
    }

    if (mode === 'subscribe' && timingSafeEqualStr(token, verifyToken)) {
      res.setHeader('Content-Type', 'text/plain');
      return res.status(200).send(String(challenge || ''));
    }

    return res.status(403).send('Forbidden: invalid verify token');
  }

  // 2. Incoming Meta Cloud API Webhook Events (POST)
  if (req.method === 'POST') {
    const rawBody = await readRawBody(req);
    const sig = req.headers['x-hub-signature-256'];
    const appSecret = (process.env.META_APP_SECRET || '').trim();

    if (!verifySignature(rawBody, sig, appSecret)) {
      console.warn('WA webhook rejected: invalid X-Hub-Signature-256', {
        hasSig: Boolean(sig),
        rawLen: rawBody.length,
        bodyType: typeof req.body,
      });
      return res.status(401).json({ ok: false, error: 'Invalid X-Hub-Signature-256 signature' });
    }

    let body = {};
    try {
      body = rawBody ? JSON.parse(rawBody) : {};
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON payload' });
    }

    console.log('WA webhook POST accepted', {
      entries: (body?.entry || []).length,
      rawLen: rawBody.length,
    });

    const accessToken = process.env.META_ACCESS_TOKEN || '';
    const defaultPhoneId = process.env.META_PHONE_NUMBER_ID || '';

    // Process incoming messages
    for (const entry of body?.entry || []) {
      for (const change of entry?.changes || []) {
        const value = change?.value;
        if (!value) continue;

        const phoneNumberId = value.metadata?.phone_number_id || defaultPhoneId;

        // Multi-tenant routing: if this phone_number_id belongs to a registered SaaS client
        // (and is NOT Aadvik's own +91 75662 45566 number), handle inside that tenant's isolated workspace.
        const matchedTenant = await lookupTenantByPhoneId(phoneNumberId, defaultPhoneId);
        if (matchedTenant) {
          await handleTenantMessages({
            tenant: matchedTenant.tenant,
            connection: matchedTenant.connection,
            value,
          }).catch((err) => {
            console.error('Tenant webhook routing error:', err?.message || err);
          });
          continue;
        }

        const contactNames = new Map();
        for (const c of value.contacts || []) {
          if (c.wa_id && c.profile?.name) {
            contactNames.set(c.wa_id, c.profile.name);
          }
        }

        // Sync Meta delivery status updates (sent / delivered / read / failed + error reason)
        // for Aadvik's own +91 75662 45566 inbox!
        if (Array.isArray(value.statuses) && value.statuses.length > 0) {
          const supabaseUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
          const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
          if (supabaseUrl && serviceKey) {
            for (const st of value.statuses) {
              const waId = st.id;
              const statusVal = st.status;
              if (!waId || !statusVal) continue;
              const errObj = Array.isArray(st.errors) && st.errors[0] ? st.errors[0] : null;
              const finalStatus = errObj
                ? `failed (${errObj.code || ''}: ${String(errObj.title || errObj.message || 'undeliverable').slice(0, 80)})`
                : statusVal;
              if (errObj) {
                console.warn('WA delivery failed for own number:', { waId, to: st.recipient_id, error: errObj });
              }
              await fetch(
                `${supabaseUrl}/rest/v1/whatsapp_messages?wa_message_id=eq.${encodeURIComponent(waId)}`,
                {
                  method: 'PATCH',
                  headers: {
                    Authorization: `Bearer ${serviceKey}`,
                    apikey: serviceKey,
                    'Content-Type': 'application/json',
                    Prefer: 'return=minimal',
                  },
                  body: JSON.stringify({ status: finalStatus.slice(0, 120) }),
                }
              ).catch(() => {});
            }
          }
        }

        for (const msg of value.messages || []) {
          if (rememberMessageId(msg.id)) continue; // Idempotent dedupe

          const contactName = contactNames.get(msg.from) || null;
          let inboundBody = '';
          if (msg.type === 'text') {
            inboundBody = msg.text?.body || '';
          } else if (msg.type === 'interactive') {
            inboundBody =
              msg.interactive?.button_reply?.title ||
              msg.interactive?.list_reply?.title ||
              '[Interactive reply]';
          } else if (msg.type === 'image') {
            inboundBody = msg.image?.caption || '[Image received]';
          } else if (msg.type === 'audio' || msg.type === 'voice') {
            inboundBody = '[Voice note received]';
          } else if (msg.type === 'document') {
            inboundBody = msg.document?.filename || '[Document received]';
          } else {
            inboundBody = `[${msg.type || 'message'}]`;
          }

          await saveMessageToSupabase({
            wa_message_id: msg.id || null,
            contact_phone: msg.from,
            contact_name: contactName,
            direction: 'inbound',
            message_type: msg.type || 'text',
            body: String(inboundBody).slice(0, 4000),
            source: 'customer',
            status: 'received',
          });

          // Mark as read if live credentials are set
          if (accessToken && phoneNumberId && msg.id) {
            sendMetaGraph(phoneNumberId, accessToken, {
              messaging_product: 'whatsapp',
              status: 'read',
              message_id: msg.id,
            }).catch(() => {});
          }

          if (!accessToken || !phoneNumberId) continue;

          const decision = buildReplyForMessage(msg);
          if (decision.kind === 'static') {
            const sendRes = await sendMetaGraph(phoneNumberId, accessToken, decision.payload).catch(
              (err) => {
                console.warn('Meta send error:', err?.message || err);
                return { sent: false };
              }
            );
            const outText =
              decision.payload?.text?.body ||
              decision.payload?.interactive?.body?.text ||
              '[Interactive Menu Sent]';
            await saveMessageToSupabase({
              wa_message_id: sendRes?.data?.messages?.[0]?.id || null,
              contact_phone: msg.from,
              contact_name: contactName,
              direction: 'outbound',
              message_type: decision.payload?.type || 'text',
              body: String(outText).slice(0, 4000),
              source: 'bot_menu',
              status: sendRes?.sent ? 'sent' : 'failed',
            });
          } else {
            const aiText = await generateAiReply(decision.text);
            const sendRes = await sendMetaGraph(
              phoneNumberId,
              accessToken,
              textPayload(msg.from, aiText)
            ).catch((err) => {
              console.warn('Meta AI send error:', err?.message || err);
              return { sent: false };
            });
            await saveMessageToSupabase({
              wa_message_id: sendRes?.data?.messages?.[0]?.id || null,
              contact_phone: msg.from,
              contact_name: contactName,
              direction: 'outbound',
              message_type: 'text',
              body: String(aiText).slice(0, 4000),
              source: 'ai',
              status: sendRes?.sent ? 'sent' : 'failed',
            });
          }
        }
      }
    }

    // Always acknowledge 200 OK to Meta to avoid duplicate retries
    return res.status(200).json({ ok: true, received: true });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
