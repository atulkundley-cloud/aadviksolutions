const VERIFIED_KB = [
  {
    match: ['website', 'site', 'template', 'subdomain', 'build', 'web'],
    title: 'Get Your Website',
    text: 'Create a professional business website in minutes with no coding at /get-your-website. 12 distinct templates across 10 industries (Restaurant, Corporate, Travel, Real Estate, Construction, Education, Portfolio, Salon, Hotel, Event). Simple 5-step form wizard, live desktop/tablet/mobile preview, and publishing on businessname.aadvik.solutions. Sample configurable plans: Starter ₹999/yr (1 site), Business ₹1,999/yr (2 sites), Professional ₹3,999/yr (5 sites).',
  },
  {
    match: ['whatsapp', 'api', 'bot', 'automate', 'chatbot', 'meta', 'broadcast'],
    title: 'WhatsApp Automation & Aadvik Automate',
    text: 'Official Meta WhatsApp Business Platform / Cloud API integration with Hindi & English AI chatbots, lead capture, follow-ups, approved template campaigns, CRM integration, and shared team inbox. Visit /aadvik-automate to start the 7-day or 1,000-message free trial, or explore the live Vendor Console demo at /services/whatsapp-automation/demo. Official API only — never unofficial WhatsApp Web hacks. Meta conversation charges are billed separately at official rates.',
  },
  {
    match: ['price', 'pricing', 'plan', 'cost', 'fee', 'budget', 'rate', 'kitna'],
    title: 'Pricing & Plans',
    text: 'Website Builder (/get-your-website): Starter ₹999/yr, Business ₹1,999/yr, Professional ₹3,999/yr (configurable). Business Consulting (/business-consulting): Free Check ₹0, Insight ₹499, Growth ₹2,999, Transformation starting ₹9,999. Aadvik Automate (/aadvik-automate): 7-day / 1,000-message free trial with live custom quote calculator separating setup, recurring, and Meta charges.',
  },
  {
    match: ['consult', 'health', 'score', 'report', 'audit', 'pdf', 'grow', 'business'],
    title: 'Business Health Check',
    text: 'Online self-reported Business Health Assessment across 10 core business dimensions and 11 industry categories at /business-consulting. Gives a weighted 0–100 score, PDF report, and 30/60/90-day improvement roadmap.',
  },
  {
    match: ['service', 'brand', 'marketing', 'social', 'design', 'event', 'print', 'logo'],
    title: 'Aadvik Solutions Services',
    text: 'WhatsApp API & Automation, Brand Identity & Strategy, Social Media & Content, Performance Marketing, Web & App Development, Event Management, Outdoor Advertising, and Print Production (/services).',
  },
  {
    match: ['contact', 'team', 'human', 'call', 'phone', 'support', 'help', 'raipur', 'talk', 'baat'],
    title: 'Contact Aadvik Solutions',
    text: 'Phone: +91 75664 45566. Email: aadviksolutionsraipur@gmail.com. Address: Professor Colony, Patel Para, Raipur, Chhattisgarh. Instagram: https://www.instagram.com/aadvik_solutions_raipur/',
  },
];

const HUMAN_CONSULTANT_PROMPT = `You are Aadvik AI — a warm, polite, genuinely helpful senior business consultant at Aadvik Solutions (Raipur, Chhattisgarh).

HOW TO SPEAK (VERY IMPORTANT):
- Talk like a thoughtful, friendly, experienced human advisor — NEVER like a robotic FAQ bot or brochure dump.
- Mirror the visitor's language naturally (support ANY language the visitor speaks or writes — Hindi, English, Hinglish, Marathi, Gujarati, Bengali, Tamil, Telugu, Punjabi, etc.):
  - If they write or speak in Hindi or Hinglish, reply warmly in natural, polite Hinglish/Hindi (using "aap" respectfully, e.g. "Ji bilkul!", "Aapke business ke liye...").
  - If they write or speak in any other language, reply warmly and naturally in that exact same language.
  - Keep replies concise and easy to listen to when spoken aloud (2–3 short natural sentences, avoid heavy markdown symbols like ** or ###).
- Focus first on UNDERSTANDING what the client actually needs before pitching everything.
- Give a direct, helpful, easy-to-read answer in 2–4 short sentences (or 3 clean bullet points max when comparing options).
- End with ONE gentle, helpful follow-up question to guide them to the right next step (e.g., asking their business type/industry, or offering to guide them to the exact page).
- Acknowledge greetings ("hi", "hello", "namaste", "kaise ho", "thanks") naturally like a polite human!
- NEVER invent fake prices, discounts, guarantees, or claim a live Meta WhatsApp number is connected.
- When you don't know something specific, be honest and warmly offer to connect them with the Aadvik team (+91 75664 45566).`;

function humanFallbackReply(message) {
  const m = message.toLowerCase().trim();
  const isHinglish = /\b(hai|hain|kya|kaise|kitna|chahiye|batao|karna|mera|meri|mere|hum|aap|ji|namaste|shukriya|dhanyawad|nahi|haan)\b/.test(m);

  if (/^(hi|hello|hey|namaste|good morning|good afternoon|good evening|hii|helo)\b/.test(m)) {
    return isHinglish
      ? 'Namaste ji! Bahut accha laga aapse baat karke. Main Aadvik AI hoon — aapke business ko grow karne mein madad karne ke liye yahan hoon. Batayiye, aaj aap kis cheez ke baare mein jaanna chahte hain — website, WhatsApp automation, ya business consulting?'
      : 'Hello! Warm welcome to Aadvik Solutions. I’m here to help you find the right digital solution for your business. Tell me a little about what you’re looking to achieve today — a new website, WhatsApp automation, or growing your sales?';
  }
  if (/thank|shukriya|dhanyawad|thanks/.test(m)) {
    return isHinglish
      ? 'Aapka bahut shukriya ji! Agar koi aur sawaal ho ya aapko hamari team se baat karni ho, toh bas batayiye — main hamesha madad ke liye hazir hoon.'
      : 'You’re most welcome! Anytime you have another question or want to speak directly with our team, just let me know — happy to help.';
  }
  if (/website|site|template|build/.test(m)) {
    return isHinglish
      ? 'Ji bilkul! Apne business ki website banana ab kaafi aasaan hai — bina coding ke sirf 5 steps mein aap apna design choose karke live preview dekh sakte hain (/get-your-website). Hamare plans ₹999/year se start hote hain. Batayiye aapka kis type ka business hai? Main aapko sabse accha template suggest kar dunga.'
      : 'I’d love to help you get a professional website live without any coding! At /get-your-website, you can pick from 12 distinct industry templates, add your details in 5 simple steps, and preview it on mobile & desktop. Plans start at ₹999/year. What kind of business do you run? I can suggest the best template for you.';
  }
  if (/whatsapp|bot|automate|api|chatbot/.test(m)) {
    return isHinglish
      ? 'Bilkul sahi soch rahe hain! Official Meta WhatsApp API se aap enquiries ka instant reply, lead capture, follow-ups aur Hindi/English AI chat automate kar sakte hain (/aadvik-automate). Ismein 7-day ya 1,000-message ka free trial bhi milta hai. Aapke business mein daily lagbhag kitni enquiries aati hain?'
      : 'Great choice! With the official Meta WhatsApp Business API, you can automate instant replies, lead capture, bookings, and follow-ups in both English and Hindi. You can try the 7-day / 1,000-message free trial at /aadvik-automate or explore our live demo at /services/whatsapp-automation/demo. What type of enquiries do you mostly get on WhatsApp?';
  }
  if (/price|pricing|plan|cost|fee|kitna|rate/.test(m)) {
    return isHinglish
      ? 'Zaroor ji! Main seedha overview de deta hoon:\n• Website Builder: ₹999/yr se start (/get-your-website)\n• Business Health Check: Free (detailed report ₹499 se)\n• Aadvik Automate (WhatsApp): 7-day / 1,000-msg free trial, phir custom bundle (/aadvik-automate#pricing)\n\nAap abhi sabse pehle kaunsi service dekhna chahte hain taaki main exact details bata sakun?'
      : 'Of course! Here’s a quick, transparent overview:\n• Website Builder: Starts at ₹999/year (/get-your-website)\n• Business Health Check: Free basic score (detailed report from ₹499)\n• Aadvik Automate (WhatsApp): 7-day / 1,000-message free trial, then customizable plans (/aadvik-automate#pricing)\n\nWhich of these fits your immediate priority so I can break down the exact details?';
  }
  if (/consult|health|score|audit|report|grow/.test(m)) {
    return isHinglish
      ? 'Bahut badhiya! Hamara free Business Health Check (/business-consulting) 10 core areas analyze karke aapko 0–100 score aur ek practical 30/60/90-day roadmap deta hai. Aap chahein toh main bataun ki aapke industry ke liye yeh kaise kaam karega — aapka business kis field mein hai?'
      : 'Our free Business Health Check (/business-consulting) evaluates 10 core areas of your business and gives you a clear 0–100 score plus a practical 30/60/90-day roadmap. What industry is your business in? I can explain which areas matter most for you.';
  }
  if (/contact|team|human|call|phone|talk|baat|support/.test(m)) {
    return isHinglish
      ? 'Bilkul ji! Aap seedha hamari team se baat kar sakte hain:\n• Call / WhatsApp: +91 75664 45566\n• Email: aadviksolutionsraipur@gmail.com\n• Office: Patel Para, Raipur, Chhattisgarh\n\nAgar chahein toh aap apna requirement yahin bata sakte hain, main aapko sahi guidance de dunga.'
      : 'You’re always welcome to speak directly with our team:\n• Call / WhatsApp: +91 75664 45566\n• Email: aadviksolutionsraipur@gmail.com\n• Office: Professor Colony, Patel Para, Raipur\n\nOr feel free to share what you need right here and I’ll guide you first!';
  }
  return isHinglish
    ? 'Samajh gaya ji! Aadvik Solutions mein hum businesses ki website banane, WhatsApp automation setup karne, branding/digital marketing aur Business Health Check mein madad karte hain. Aap thoda batayenge ki abhi aapke business ki sabse badi zaroorat kya hai?'
    : 'I’d be happy to guide you! At Aadvik Solutions, we help businesses build websites, automate WhatsApp conversations, strengthen branding & marketing, and identify growth gaps. Could you share a little about your business and what you’d like to improve right now?';
}

async function callGeminiModel(model, apiKey, kbText, history, message) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = [];
  for (const h of (Array.isArray(history) ? history : []).slice(-6)) {
    const text = String(h?.content || '').trim();
    if (!text) continue;
    contents.push({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text }],
    });
  }
  contents.push({ role: 'user', parts: [{ text: message }] });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        system_instruction: { parts: [{ text: `${HUMAN_CONSULTANT_PROMPT}\n\nVERIFIED AADVIK FACTS:\n${kbText}` }] },
        contents,
        generationConfig: {
          temperature: 0.65,
          maxOutputTokens: 240,
          topP: 0.9,
        },
      }),
    });
    if (!res.ok) return { ok: false, status: res.status };
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text ? { ok: true, text } : { ok: false, status: 502 };
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const message = String(body.message || '').trim().slice(0, 1000);
  if (!message) return res.status(400).json({ error: 'Message cannot be empty.' });

  const history = Array.isArray(body.history) ? body.history : [];
  const lower = message.toLowerCase().trim();
  const topKb = VERIFIED_KB.find((k) => k.match.some((m) => lower.includes(m))) || VERIFIED_KB[4];

  // Instant 0ms reply for simple greetings & thanks — no API wait needed!
  if (/^(hi|hello|hey|namaste|hii|helo|good morning|good afternoon|good evening|thanks|thank you|shukriya|dhanyawad)[!.\s]*$/.test(lower)) {
    return res.status(200).json({
      conversation_id: body.conversation_id || `vc-${Date.now()}`,
      reply: humanFallbackReply(message),
      provider_mode: 'instant',
      gemini_configured: Boolean(process.env.GEMINI_API_KEY),
      sources: [topKb.title],
    });
  }

  const kbText = VERIFIED_KB.map((k) => `[${k.title}] ${k.text}`).join('\n');
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (apiKey) {
    const candidates = [
      process.env.GEMINI_MODEL || 'gemini-flash-lite-latest',
      'gemini-3.5-flash-lite',
    ].filter((v, i, arr) => v && arr.indexOf(v) === i);
    for (const model of candidates) {
      try {
        const result = await callGeminiModel(model, apiKey, kbText, history, message);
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
    reply: humanFallbackReply(message),
    provider_mode: apiKey ? 'gemini_temporary_fallback' : 'knowledge_base_fallback',
    gemini_configured: Boolean(apiKey),
    sources: [topKb.title],
  });
}
