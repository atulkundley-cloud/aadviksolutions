export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const configured = {
    meta_app_id: Boolean(process.env.META_APP_ID),
    meta_app_secret: Boolean(process.env.META_APP_SECRET),
    meta_webhook_verify_token: Boolean(process.env.META_WEBHOOK_VERIFY_TOKEN),
    meta_access_token: Boolean(process.env.META_ACCESS_TOKEN),
    meta_phone_number_id: Boolean(process.env.META_PHONE_NUMBER_ID),
    meta_waba_id: Boolean(process.env.META_WABA_ID),
    gemini_ai_replies: Boolean(process.env.GEMINI_API_KEY),
    inbox_storage: Boolean(
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
        (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL)
    ),
  };

  const liveReady =
    configured.meta_webhook_verify_token &&
    configured.meta_access_token &&
    configured.meta_phone_number_id;

  const techProviderReady =
    liveReady && configured.meta_app_id && configured.meta_app_secret;

  return res.status(200).json({
    ok: true,
    brand: 'Aadvik Solutions',
    business_number: '+91 75662 45566',
    webhook_url: 'https://www.aadvik.solutions/api/webhooks/whatsapp',
    legal_urls: {
      privacy_policy: 'https://www.aadvik.solutions/privacy-policy',
      terms_of_service: 'https://www.aadvik.solutions/terms-of-service',
      data_deletion: 'https://www.aadvik.solutions/data-deletion',
    },
    graph_version: process.env.META_GRAPH_VERSION || 'v21.0',
    live_ready: liveReady,
    tech_provider_ready: techProviderReady,
    configured,
  });
}
