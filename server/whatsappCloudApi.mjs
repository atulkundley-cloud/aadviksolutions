/**
 * Official Meta WhatsApp Business Cloud API Adapter for Aadvik Automate.
 * Modeled after official Meta Cloud API patterns (e.g. fbsamples/whatsapp-business-jaspers-market):
 * - Interactive Reply Buttons
 * - Interactive Multi-Section Lists
 * - Approved Template Messages
 * - Mark-as-Read receipts
 * - Nested Webhook Payload Parser (messages + interactive replies + status updates)
 *
 * When META_ACCESS_TOKEN / META_PHONE_NUMBER_ID are not set, calls return an
 * honest sandbox result rather than falsely claiming a live message was sent.
 */

const GRAPH_VERSION = process.env.META_GRAPH_VERSION || 'v21.0';

export function buildTextMessage(to, body, previewUrl = false) {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'text',
    text: { preview_url: previewUrl, body },
  };
}

export function buildInteractiveButtons(to, bodyText, buttons = []) {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'interactive',
    interactive: {
      type: 'button',
      body: { text: bodyText },
      action: {
        buttons: buttons.slice(0, 3).map((b, i) => ({
          type: 'reply',
          reply: {
            id: String(b.id || `btn_${i}`),
            title: String(b.title || b).slice(0, 20),
          },
        })),
      },
    },
  };
}

export function buildInteractiveList(to, headerText, bodyText, buttonLabel, sections = []) {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'interactive',
    interactive: {
      type: 'list',
      header: { type: 'text', text: String(headerText || 'Menu').slice(0, 60) },
      body: { text: String(bodyText || 'Please choose an option below:') },
      action: {
        button: String(buttonLabel || 'View Options').slice(0, 20),
        sections: sections.slice(0, 10).map((sec) => ({
          title: String(sec.title || 'Options').slice(0, 24),
          rows: (sec.rows || []).slice(0, 10).map((r, i) => ({
            id: String(r.id || `row_${i}`),
            title: String(r.title || '').slice(0, 24),
            description: r.description ? String(r.description).slice(0, 72) : undefined,
          })),
        })),
      },
    },
  };
}

export function buildTemplateMessage(to, templateName, languageCode = 'en_IN', bodyParams = []) {
  const components = bodyParams.length > 0
    ? [{ type: 'body', parameters: bodyParams.map((p) => ({ type: 'text', text: String(p) })) }]
    : [];
  return {
    messaging_product: 'whatsapp',
    to,
    type: 'template',
    template: {
      name: templateName,
      language: { code: languageCode },
      components,
    },
  };
}

export function buildMarkAsReadPayload(messageId) {
  return {
    messaging_product: 'whatsapp',
    status: 'read',
    message_id: messageId,
  };
}

/**
 * Parses an incoming Meta Cloud API webhook event into normalized messages & statuses.
 */
export function parseMetaWebhookPayload(body) {
  const messages = [];
  const statuses = [];

  for (const entry of body?.entry || []) {
    for (const change of entry?.changes || []) {
      const value = change?.value;
      if (!value) continue;
      const phoneNumberId = value.metadata?.phone_number_id || '';
      const displayPhone = value.metadata?.display_phone_number || '';

      for (const msg of value.messages || []) {
        let text = '';
        let replyId = '';
        if (msg.type === 'text') {
          text = msg.text?.body || '';
        } else if (msg.type === 'interactive') {
          const inter = msg.interactive;
          if (inter?.type === 'button_reply') {
            replyId = inter.button_reply?.id || '';
            text = inter.button_reply?.title || '';
          } else if (inter?.type === 'list_reply') {
            replyId = inter.list_reply?.id || '';
            text = inter.list_reply?.title || '';
          }
        } else if (msg.type === 'order') {
          text = `Order received (${msg.order?.product_items?.length || 0} items)`;
        }

        messages.push({
          id: msg.id,
          from: msg.from,
          type: msg.type,
          text,
          reply_id: replyId,
          timestamp: msg.timestamp,
          phone_number_id: phoneNumberId,
          display_phone: displayPhone,
        });
      }

      for (const st of value.statuses || []) {
        statuses.push({
          id: st.id,
          recipient_id: st.recipient_id,
          status: st.status,
          timestamp: st.timestamp,
          phone_number_id: phoneNumberId,
        });
      }
    }
  }

  return { messages, statuses };
}

/**
 * Dispatches a payload to the official Meta Graph API when credentials are configured.
 */
export async function sendCloudApiMessage({ phoneNumberId, accessToken, payload }) {
  const resolvedPhoneId = phoneNumberId || process.env.META_PHONE_NUMBER_ID;
  const resolvedToken = accessToken || process.env.META_ACCESS_TOKEN;

  if (!resolvedPhoneId || !resolvedToken) {
    return {
      sent: false,
      sandbox: true,
      reason: 'META_ACCESS_TOKEN or META_PHONE_NUMBER_ID not configured.',
      payload_preview: payload,
    };
  }

  const endpoint = `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(resolvedPhoneId)}/messages`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resolvedToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { sent: false, sandbox: false, status: res.status, error: data.error || data };
  }
  return { sent: true, sandbox: false, response: data };
}
