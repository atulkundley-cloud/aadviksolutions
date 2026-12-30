const VERIFIED_KB = [
  {
    match: ['website', 'site', 'template', 'subdomain', 'build', 'web'],
    title: 'Get Your Website',
    text: 'Create a professional business website in minutes with no coding at /get-your-website. 12 distinct templates across 10 industries (Restaurant, Corporate, Travel, Real Estate, Construction, Education, Portfolio, Salon, Hotel, Event). Simple step-by-step live preview editor and publishing on businessname.aadvik.solutions. Pricing: ALL categories FREE for 7 days, then ₹499/month.',
  },
  {
    match: ['whatsapp', 'api', 'bot', 'automate', 'chatbot', 'meta', 'broadcast'],
    title: 'WhatsApp Automation & Aadvik Automate',
    text: 'Official Meta WhatsApp Business Platform / Cloud API integration with Hindi & English AI chatbots, lead capture, follow-ups, approved template campaigns, CRM integration, and shared team inbox. Visit /aadvik-automate to get started or explore the live Vendor Console demo at /services/whatsapp-automation/demo. Pricing: ₹2,499/month platform subscription fee. Meta WhatsApp Business API & template messaging charges are billed separately by Meta.',
  },
  {
    match: ['price', 'pricing', 'plan', 'cost', 'fee', 'budget', 'rate', 'kitna'],
    title: 'Pricing & Plans',
    text: 'Get Your Website (/get-your-website): ALL categories FREE for 7 days, then ₹499/month. WhatsApp Business Automation (/aadvik-automate): ₹2,499/month platform subscription (Meta charges separate). Business Consulting (/business-consulting): Free Check ₹0, Insight ₹499, Growth ₹2,999, Transformation starting ₹9,999.',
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
          maxOutputTokens: 900,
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

const AADVIK_OWN_PHONES = new Set(['7566445566', '7566245566']);

const SERVICE_CLASSIFIERS = [
  { label: 'WhatsApp Business Automation', terms: ['whatsapp', 'wa api', 'chatbot', 'automation', 'automate', 'broadcast', 'bot', 'auto reply', 'meta api'] },
  { label: 'Get Your Website (DIY Builder)', terms: ['get your website', 'diy website', 'website builder', 'template', 'subdomain', 'no code', '499'] },
  { label: 'Website Design & Development', terms: ['website', 'web dev', 'webpage', 'e-commerce', 'ecommerce', 'shopify', 'react', 'site banana', 'website chahiye', 'web'] },
  { label: 'Business Consulting & Health Check', terms: ['consulting', 'consultant', 'health check', 'audit', 'roadmap', 'business growth', 'business grow'] },
  { label: 'Brand Identity & Logo Design', terms: ['logo', 'branding', 'brand identity', 'packaging', 'brand'] },
  { label: 'Social Media Marketing', terms: ['social media', 'instagram', 'facebook', 'reels', 'content', 'smm'] },
  { label: 'Performance Marketing (Ads)', terms: ['meta ads', 'google ads', 'ads', 'lead generation', 'ppc', 'campaign', 'digital marketing', 'marketing'] },
  { label: 'Graphic Design', terms: ['graphic', 'poster', 'banner', 'brochure', 'flyer', 'catalogue', 'design', 'creative'] },
  { label: 'Mobile App / Custom Software', terms: ['mobile app', 'android', 'ios', 'software', 'crm', 'erp', 'app'] },
  { label: 'Event Management', terms: ['event', 'stage', 'launch', 'summit', 'wedding'] },
  { label: 'Outdoor Advertising', terms: ['outdoor', 'hoarding', 'billboard', 'flex', 'gantry'] },
  { label: 'Printing Solutions', terms: ['print', 'printing', 'visiting card', 'box'] },
];

function extractPhoneNumber(text) {
  const matches = String(text || '').match(/(?:\+?91[\s-]?)?0?[6-9]\d[\d\s-]{7,11}\d/g) || [];
  for (const raw of matches) {
    const digits = raw.replace(/\D/g, '');
    const last10 = digits.length >= 10 ? digits.slice(-10) : '';
    if (last10.length === 10 && /^[6-9]/.test(last10) && !AADVIK_OWN_PHONES.has(last10)) {
      return `+91 ${last10.slice(0, 5)} ${last10.slice(5)}`;
    }
  }
  return null;
}

function extractEmail(text) {
  const m = String(text || '').match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return m ? m[0].toLowerCase() : '';
}

function extractName(text) {
  const patterns = [
    /(?:my name is|i am|i'm|this is|naam)\s+([A-Za-z][A-Za-z\s]{1,30})/i,
    /(?:main|mera naam)\s+([A-Za-z][A-Za-z\s]{1,30})(?:\s+hai|\s+hoon|\s+hu|\s+bol)/i,
  ];
  for (const re of patterns) {
    const m = String(text || '').match(re);
    if (m && m[1]) {
      return m[1].trim().split(/\s+/).slice(0, 3).join(' ');
    }
  }
  return '';
}

function detectRequiredService(conversationText) {
  const lower = String(conversationText || '').toLowerCase();
  for (const s of SERVICE_CLASSIFIERS) {
    if (s.terms.some((t) => lower.includes(t))) return s.label;
  }
  return 'General Enquiry (Aadvik AI)';
}

async function createAdminEnquiryFromAi({ phone, email, name, service, message, history }) {
  const supabaseUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const apiKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';
  if (!supabaseUrl || !apiKey) return { created: false, reason: 'missing_supabase_env' };

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    apikey: apiKey,
    'Content-Type': 'application/json',
  };

  // Dedupe: skip if same phone already created a new AI lead in the last 10 minutes
  try {
    const sinceIso = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const checkResp = await fetch(
      `${supabaseUrl}/rest/v1/contact_enquiries?phone=eq.${encodeURIComponent(phone)}&created_at=gte.${encodeURIComponent(sinceIso)}&select=id&limit=1`,
      { headers }
    );
    if (checkResp.ok) {
      const existing = await checkResp.json().catch(() => []);
      if (Array.isArray(existing) && existing.length > 0) {
        return { created: false, duplicate: true };
      }
    }
  } catch {
    // Non-fatal dedupe check
  }

  const contextLines = (Array.isArray(history) ? history : [])
    .slice(-4)
    .map((h) => `${h.role === 'assistant' ? 'AI' : 'Visitor'}: ${String(h.content || '').slice(0, 180)}`);
  contextLines.push(`Visitor: ${String(message).slice(0, 300)}`);

  const summaryMessage =
    `[Auto-captured via Aadvik AI Chat]\n` +
    `Detected Service: ${service}\n` +
    `Phone: ${phone}\n` +
    (email ? `Email: ${email}\n` : '') +
    `\nRecent Chat:\n${contextLines.join('\n')}`;

  try {
    const insertResp = await fetch(`${supabaseUrl}/rest/v1/contact_enquiries`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'return=minimal' },
      body: JSON.stringify({
        name: name || 'Aadvik AI Lead',
        email: email || 'ai-lead@aadvik.solutions',
        phone,
        service,
        message: summaryMessage.slice(0, 2000),
        status: 'new',
        created_at: new Date().toISOString(),
      }),
    });
    return { created: insertResp.ok, status: insertResp.status };
  } catch (err) {
    console.warn('Aadvik AI enquiry capture failed:', err?.message || err);
    return { created: false, error: err?.message || String(err) };
  }
}

function fallbackRecipeIngredients(dishName) {
  const d = String(dishName || '').toLowerCase();
  if (d.includes('paneer')) {
    return [
      { name: 'Fresh Paneer', qty: 120, unit: 'g' },
      { name: 'Cooking Oil', qty: 20, unit: 'ml' },
      { name: 'Butter', qty: 15, unit: 'g' },
      { name: 'Cashew (Kaju)', qty: 20, unit: 'g' },
      { name: 'Onion', qty: 60, unit: 'g' },
      { name: 'Tomato', qty: 80, unit: 'g' },
      { name: 'Ginger Garlic Paste', qty: 10, unit: 'g' },
      { name: 'Cream', qty: 20, unit: 'ml' },
      { name: 'Spices & Masala', qty: 10, unit: 'g' },
    ];
  }
  if (d.includes('chicken') || d.includes('mutton')) {
    const meat = d.includes('mutton') ? 'Mutton' : 'Chicken (Curry Cut)';
    return [
      { name: meat, qty: 180, unit: 'g' },
      { name: 'Cooking Oil', qty: 25, unit: 'ml' },
      { name: 'Onion', qty: 75, unit: 'g' },
      { name: 'Tomato', qty: 70, unit: 'g' },
      { name: 'Ginger Garlic Paste', qty: 15, unit: 'g' },
      { name: 'Curd', qty: 30, unit: 'g' },
      { name: 'Spices & Masala', qty: 12, unit: 'g' },
    ];
  }
  if (d.includes('biryani') || d.includes('rice') || d.includes('pulao')) {
    return [
      { name: 'Basmati Rice', qty: 120, unit: 'g' },
      { name: 'Cooking Oil', qty: 20, unit: 'ml' },
      { name: 'Onion', qty: 50, unit: 'g' },
      { name: 'Ghee', qty: 10, unit: 'g' },
      { name: 'Spices & Masala', qty: 10, unit: 'g' },
    ];
  }
  if (d.includes('naan') || d.includes('roti') || d.includes('paratha')) {
    return [
      { name: 'Wheat Flour (Atta)', qty: 80, unit: 'g' },
      { name: 'Butter', qty: 10, unit: 'g' },
    ];
  }
  if (d.includes('dal')) {
    return [
      { name: 'Yellow Dal', qty: 80, unit: 'g' },
      { name: 'Cooking Oil', qty: 15, unit: 'ml' },
      { name: 'Butter', qty: 10, unit: 'g' },
      { name: 'Onion', qty: 40, unit: 'g' },
      { name: 'Tomato', qty: 40, unit: 'g' },
      { name: 'Spices & Masala', qty: 8, unit: 'g' },
    ];
  }
  return [
    { name: 'Cooking Oil', qty: 15, unit: 'ml' },
    { name: 'Onion', qty: 40, unit: 'g' },
    { name: 'Tomato', qty: 40, unit: 'g' },
    { name: 'Spices & Masala', qty: 8, unit: 'g' },
  ];
}

async function handleRecipeGeneration(body, res) {
  const dishName = String(body.dish_name || '').trim().slice(0, 120);
  if (!dishName) return res.status(400).json({ error: 'dish_name is required.' });
  const category = String(body.category || '').trim();
  const invNames = Array.isArray(body.inventory_items)
    ? body.inventory_items.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 60)
    : [];

  const apiKey = process.env.GEMINI_API_KEY || '';
  if (apiKey) {
    const models = [
      process.env.GEMINI_MODEL || 'gemini-flash-lite-latest',
      'gemini-2.0-flash-lite',
    ].filter((v, i, arr) => v && arr.indexOf(v) === i);

    const prompt =
      `Generate a realistic single-serving Indian restaurant recipe ingredient list for "${dishName}"` +
      (category ? ` (Category: ${category})` : '') +
      `. If relevant, prefer matching these inventory names exactly: ${invNames.join(', ') || 'standard Indian kitchen ingredients'}.\n` +
      `Return ONLY a valid JSON array (no markdown, no explanation) where every item has: ` +
      `{"name": string, "qty": number, "unit": "g"|"ml"|"pcs"|"kg"|"ltr"}. Example: [{"name":"Fresh Paneer","qty":120,"unit":"g"}]`;

    for (const model of models) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const r = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 500 },
          }),
        });
        if (!r.ok) continue;
        const json = await r.json();
        const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const cleaned = raw.replace(/```json|```/gi, '').trim();
        const match = cleaned.match(/\[[\s\S]*\]/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const ingredients = parsed
              .map((it) => ({
                name: String(it?.name || '').trim(),
                qty: Number(it?.qty) || 0,
                unit: ['g', 'ml', 'pcs', 'kg', 'ltr'].includes(String(it?.unit || '').toLowerCase())
                  ? String(it.unit).toLowerCase()
                  : 'g',
              }))
              .filter((it) => it.name && it.qty > 0);
            if (ingredients.length > 0) {
              return res.status(200).json({ ok: true, ingredients, source: 'gemini_live' });
            }
          }
        }
      } catch {
        // try next model or fallback
      } finally {
        clearTimeout(timer);
      }
    }
  }

  return res.status(200).json({
    ok: true,
    ingredients: fallbackRecipeIngredients(dishName),
    source: 'fallback',
  });
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (body.mode === 'recipe') {
    return handleRecipeGeneration(body, res);
  }
  const message = String(body.message || '').trim().slice(0, 1000);
  if (!message) return res.status(400).json({ error: 'Message cannot be empty.' });

  const history = Array.isArray(body.history) ? body.history : [];
  const lower = message.toLowerCase().trim();
  const topKb = VERIFIED_KB.find((k) => k.match.some((m) => lower.includes(m))) || VERIFIED_KB[4];

  // Auto-capture lead in Admin (/admin/enquiries) whenever a visitor shares their phone number!
  const detectedPhone = extractPhoneNumber(message);
  let leadCaptured = null;
  if (detectedPhone) {
    const fullConvoText = [
      ...history.filter((h) => h.role !== 'assistant').map((h) => h.content || ''),
      message,
    ].join(' ');
    const detectedService = detectRequiredService(fullConvoText);
    const detectedEmail = extractEmail(fullConvoText);
    const detectedName = extractName(fullConvoText);

    const saveResult = await createAdminEnquiryFromAi({
      phone: detectedPhone,
      email: detectedEmail,
      name: detectedName,
      service: detectedService,
      message,
      history,
    });
    leadCaptured = {
      phone: detectedPhone,
      service: detectedService,
      name: detectedName || undefined,
      saved: Boolean(saveResult.created || saveResult.duplicate),
    };

    const isHinglish = /\b(hai|hain|kya|kaise|kitna|chahiye|batao|karna|mera|meri|mere|hum|aap|ji|namaste|call|baat|contact)\b/.test(fullConvoText.toLowerCase());
    const confirmReply = isHinglish
      ? `Shukriya ji! Maine aapka number ${detectedPhone} aur ${detectedService} ki requirement hamari team ke paas Admin panel mein register kar di hai. Hamari team jaldi hi aapse call ya WhatsApp par sampark karegi! Kya aapko iske alawa kuch aur jaanna hai?`
      : `Thank you! I've logged your inquiry for ${detectedService} with your number ${detectedPhone} for the Aadvik Solutions team. Our team will reach out to you shortly via call or WhatsApp! Is there anything else I can help you with right now?`;

    return res.status(200).json({
      conversation_id: body.conversation_id || `vc-${Date.now()}`,
      reply: confirmReply,
      provider_mode: 'lead_captured',
      lead_captured: leadCaptured,
      gemini_configured: Boolean(process.env.GEMINI_API_KEY),
      sources: [detectedService],
    });
  }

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
