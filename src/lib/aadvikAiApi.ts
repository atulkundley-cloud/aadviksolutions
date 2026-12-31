/**
 * Abstracted API client for Aadvik AI.
 * Calls the secure backend (/api/ai/*) where GEMINI_API_KEY lives server-side only.
 * On static Vercel previews (when /api/ai/* returns 404), responds strictly from
 * verified Aadvik Knowledge Base info — NEVER pretending live Gemini is connected.
 */
import { getBgiToken } from './bgiApi';

const VISITOR_KEY = 'aadvik_ai_visitor_id';
export function getVisitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = `v-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return 'v-anon';
  }
}

const VERIFIED_KB = [
  { match: ['website', 'site', 'template', 'subdomain', 'build'], title: 'Get Your Website', text: 'Create a professional business website in minutes with no coding at /get-your-website. Choose from 12 distinct templates across 10 industries, customize via a 5-step form wizard, preview on desktop/tablet/mobile, and publish to businessname.aadvik.solutions. Sample configurable plans: Starter ₹999/yr (1 site), Business ₹1,999/yr (2 sites), Professional ₹3,999/yr (5 sites).', link: '/get-your-website' },
  { match: ['whatsapp', 'api', 'bot', 'automate', 'chatbot', 'meta'], title: 'WhatsApp Automation & Aadvik Automate', text: 'Official Meta WhatsApp Business Platform / Cloud API setup with Hindi & English AI chatbots, lead capture, follow-ups, campaigns, CRM integration, and shared team inbox. Visit /aadvik-automate to start the 7-day or 1,000-message free trial, or try the live 9-module Vendor Console at /services/whatsapp-automation/demo.', link: '/aadvik-automate' },
  { match: ['price', 'pricing', 'plan', 'cost', 'fee'], title: 'Pricing & Plans', text: '• Website Builder (/get-your-website): Starter ₹999/yr, Business ₹1,999/yr, Professional ₹3,999/yr (admin-configurable).\n• Business Consulting (/business-consulting): Free Check ₹0, Insight ₹499, Growth ₹2,999, Transformation starting ₹9,999.\n• Aadvik Automate (/aadvik-automate): 7-day / 1,000-message free trial; live custom quote calculator separates setup, recurring, and Meta charges.', link: '/aadvik-automate#pricing' },
  { match: ['consult', 'health', 'score', 'report', 'audit', 'pdf'], title: 'Business Health Check', text: 'Take our industry-specific self-reported Business Health Assessment across 10 dimensions at /business-consulting. Receive a weighted 0–100 score, PDF report, and 30/60/90-day improvement roadmap.', link: '/business-consulting' },
  { match: ['service', 'brand', 'marketing', 'social', 'design', 'event', 'print'], title: 'Aadvik Solutions Services', text: 'We offer WhatsApp API & Automation, Brand Identity & Strategy, Social Media & Content, Performance Marketing, Web & App Development, Event Management, Outdoor Advertising, and Print Production. Explore all services at /services.', link: '/services' },
  { match: ['contact', 'team', 'human', 'call', 'phone', 'support', 'help', 'raipur'], title: 'Talk to Our Team', text: 'Reach Aadvik Solutions at +91 75662 45566, email aadviksolutionsraipur@gmail.com, or visit Professor Colony, Patel Para, Raipur, Chhattisgarh. You can also chat directly on WhatsApp or visit /contact.', link: '/contact' },
];

async function req<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getBgiToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(path, { ...options, headers, credentials: 'include' });
  const ct = res.headers.get('content-type') || '';
  if (res.status === 404 || (!res.ok && !ct.includes('application/json'))) {
    throw new Error('__FALLBACK__');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
}

export const aadvikAiApi = {
  getConfig: async () => {
    try { return await req('/api/ai/config'); }
    catch { return { enabled: true, model_name: 'gemini-3.8-flash', gemini_configured: false }; }
  },
  chat: async (payload: { message: string; conversation_id?: string | null; specialist_mode: string; history?: { role: string; content: string }[] }) => {
    try {
      return await req('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ ...payload, visitor_id: getVisitorId() }),
      });
    } catch (err: any) {
      if (err.message !== '__FALLBACK__') throw err;
      const lower = payload.message.toLowerCase();
      const hit = VERIFIED_KB.find((k) => k.match.some((m) => lower.includes(m))) || VERIFIED_KB[4];
      const isHinglish = /\b(hai|hain|kya|kaise|kitna|chahiye|batao|karna|mera|meri|hum|aap|ji|namaste)\b/.test(lower);
      const warmReply = isHinglish
        ? `Ji bilkul! ${hit.title} ke baare mein batata hoon — ${hit.text}\n\nBatayiye aapke business ke liye main ismein aur kya detail share karun?`
        : `I’d be happy to help with ${hit.title}! ${hit.text}\n\nWhat type of business do you run so I can guide you to the best option?`;
      return {
        conversation_id: payload.conversation_id || `local-${Date.now()}`,
        reply: warmReply,
        provider_mode: 'knowledge_base_fallback',
        gemini_configured: false,
        sources: [hit.title],
        suggested_link: hit.link,
      };
    }
  },
  escalate: async (payload: { name: string; phone: string; email?: string; topic: string; summary?: string }) => {
    try { return await req('/api/ai/escalate', { method: 'POST', body: JSON.stringify(payload) }); }
    catch { return { id: `esc-${Date.now()}`, status: 'open' }; }
  },
  getAdminOverview: async () => {
    try { return await req('/api/ai/admin/overview'); }
    catch {
      const cfg = await aadvikAiApi.getConfig();
      return {
        settings: {
          enabled: cfg.enabled ? 1 : 0,
          model_name: cfg.model_name || 'gemini-flash-lite-latest',
          system_instructions: 'Official Aadvik AI assistant.',
          rate_limit_per_min: 20,
        },
        kb: VERIFIED_KB.map((k, i) => ({ id: `kb-${i}`, category: 'Verified', title: k.title, content: k.text })),
        escalations: [],
        stats: {
          total_conversations: 0,
          total_messages: 0,
          human_escalations: 0,
          gemini_configured: Boolean(cfg.gemini_configured),
        },
      };
    }
  },
  saveAdminSettings: (payload: any) => req('/api/ai/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),
  addKnowledgeEntry: (payload: any) => req('/api/ai/admin/kb', { method: 'POST', body: JSON.stringify(payload) }),
};
