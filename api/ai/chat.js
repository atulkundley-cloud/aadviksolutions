const VERIFIED_KB = [
  {
    match: ['website', 'site', 'template', 'subdomain', 'build'],
    title: 'Get Your Website',
    text: 'Create a professional business website in minutes with no coding at /get-your-website. Choose from 12 distinct templates across 10 industries (Restaurant, Corporate, Travel, Real Estate, Construction, Education, Portfolio, Salon, Hotel, Event). Simple 5-step form wizard, live desktop/tablet/mobile preview, and subdomain publishing on businessname.aadvik.solutions. Sample configurable plans: Starter ₹999/yr (1 site), Business ₹1,999/yr (2 sites), Professional ₹3,999/yr (5 sites).',
  },
  {
    match: ['whatsapp', 'api', 'bot', 'automate', 'chatbot', 'meta'],
    title: 'WhatsApp Automation & Aadvik Automate',
    text: 'Aadvik Solutions offers official Meta WhatsApp Business Platform / Cloud API integration, Hindi & English AI chatbots, lead capture, follow-ups, approved template campaigns, CRM integration, and shared team inbox. Visit /aadvik-automate to start the 7-day or 1,000-message free trial, or try the live 9-module Vendor Console demo at /services/whatsapp-automation/demo. We never use unofficial WhatsApp Web automation.',
  },
  {
    match: ['price', 'pricing', 'plan', 'cost', 'fee'],
    title: 'Pricing & Plans',
    text: 'Website Builder (/get-your-website): Starter ₹999/yr, Business ₹1,999/yr, Professional ₹3,999/yr (admin-configurable). Business Consulting (/business-consulting): Free Check ₹0, Insight ₹499, Growth ₹2,999, Transformation starting ₹9,999. Aadvik Automate (/aadvik-automate): 7-day / 1,000-message free trial with a live custom quote calculator separating setup, recurring, and Meta charges.',
  },
  {
    match: ['consult', 'health', 'score', 'report', 'audit', 'pdf'],
    title: 'Business Health Check',
    text: 'Take our industry-specific self-reported Business Health Assessment across 10 dimensions at /business-consulting. Receive a weighted 0–100 score, PDF report, and 30/60/90-day improvement roadmap.',
  },
  {
    match: ['service', 'brand', 'marketing', 'social', 'design', 'event', 'print'],
    title: 'Aadvik Solutions Services',
    text: 'Core services include WhatsApp API & Automation, Brand Identity & Strategy, Social Media & Content, Performance Marketing, Web & App Development, Event Management, Outdoor Advertising, and Print Production. Explore all services at /services.',
  },
  {
    match: ['contact', 'team', 'human', 'call', 'phone', 'support', 'help', 'raipur'],
    title: 'Contact Aadvik Solutions',
    text: 'Phone: +91 75664 45566. Email: aadviksolutionsraipur@gmail.com. Address: Professor Colony, Patel Para, Raipur, Chhattisgarh. Instagram: https://www.instagram.com/aadvik_solutions_raipur/',
  },
];

const SYSTEM_PROMPT = `You are Aadvik AI, the official intelligent business assistant of Aadvik Solutions (Raipur, Chhattisgarh).
Answer warmly, concisely, and practically using ONLY the verified Aadvik Knowledge Base provided below.
Support English, Hindi, and Hinglish naturally based on how the visitor writes.
Never invent prices, discounts, guarantees, or live Meta connection statuses.
If information is unavailable, tell the visitor honestly and suggest contacting +91 75664 45566.`;

async function callGeminiModel(model, apiKey, kbText, message) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: `${SYSTEM_PROMPT}\n\nVERIFIED KNOWLEDGE BASE:\n${kbText}` }] },
      contents: [{ role: 'user', parts: [{ text: message }] }],
      generationConfig: { temperature: 0.35, maxOutputTokens: 500 },
    }),
  });
  if (!res.ok) return { ok: false, status: res.status };
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  return text ? { ok: true, text } : { ok: false, status: 502 };
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const message = String(body.message || '').trim().slice(0, 1500);
  if (!message) return res.status(400).json({ error: 'Message cannot be empty.' });

  const kbText = VERIFIED_KB.map((k) => `[${k.title}] ${k.text}`).join('\n');
  const lower = message.toLowerCase();
  const topKb = VERIFIED_KB.find((k) => k.match.some((m) => lower.includes(m))) || VERIFIED_KB[4];

  const apiKey = process.env.GEMINI_API_KEY || '';
  if (apiKey) {
    const models = [process.env.GEMINI_MODEL || 'gemini-3.8-flash', 'gemini-2.5-flash'];
    for (const model of models) {
      try {
        const result = await callGeminiModel(model, apiKey, kbText, message);
        if (result.ok) {
          return res.status(200).json({
            conversation_id: body.conversation_id || `vc-${Date.now()}`,
            reply: result.text,
            provider_mode: 'gemini_live',
            gemini_configured: true,
            model_used: model,
            sources: [topKb.title],
          });
        }
      } catch {}
    }
  }

  return res.status(200).json({
    conversation_id: body.conversation_id || `vc-${Date.now()}`,
    reply: topKb.text,
    provider_mode: apiKey ? 'gemini_temporary_fallback' : 'knowledge_base_fallback',
    gemini_configured: Boolean(apiKey),
    sources: [topKb.title],
  });
}
