/**
 * Real Supabase-JWT authenticated API client for Aadvik WhatsApp Automation SaaS.
 * Talks exclusively to /api/automate/saas and /api/automate/admin.
 * Never passes tenant_id from the frontend — server resolves it strictly from auth.uid().
 */
import { supabase } from './supabase';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.access_token) {
      headers.Authorization = `Bearer ${session.access_token}`;
    }
  }
  return headers;
}

async function callSaas<T = any>(
  base: '/api/automate/saas' | '/api/automate/admin',
  action: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = 'GET',
  body?: Record<string, any>
): Promise<T> {
  const headers = await getAuthHeaders();
  const resp = await fetch(`${base}?action=${encodeURIComponent(action)}`, {
    method,
    headers,
    ...(method !== 'GET' && body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || data.ok === false) {
    throw new Error(data.error || `Request failed (${resp.status})`);
  }
  return data as T;
}

export const saasApi = {
  // Public
  publicSettings: () => callSaas('/api/automate/saas', 'public_settings', 'GET'),

  // Client Workspace
  dashboard: () => callSaas('/api/automate/saas', 'dashboard', 'GET'),
  saveOnboarding: (data: any) => callSaas('/api/automate/saas', 'onboarding_save', 'POST', data),
  connectWhatsApp: (data: {
    meta_business_id?: string;
    waba_id: string;
    phone_number_id: string;
    access_token: string;
    connection_method?: 'embedded_signup' | 'manual_api';
  }) => callSaas('/api/automate/saas', 'whatsapp_connect', 'POST', data),
  verifyWhatsApp: () => callSaas('/api/automate/saas', 'whatsapp_verify', 'POST', {}),

  // Contacts CRM
  getContacts: () => callSaas('/api/automate/saas', 'contacts', 'GET'),
  saveContact: (data: any) => callSaas('/api/automate/saas', 'contacts', 'POST', data),
  updateContact: (data: any) => callSaas('/api/automate/saas', 'contacts', 'PATCH', data),
  deleteContact: (id: string) => callSaas('/api/automate/saas', 'contacts', 'DELETE', { id }),
  importContacts: (contacts: any[]) => callSaas('/api/automate/saas', 'contacts_import', 'POST', { contacts }),

  // Live Chats
  getMessages: () => callSaas('/api/automate/saas', 'messages', 'GET'),
  sendMessage: (to: string, body: string) =>
    callSaas('/api/automate/saas', 'messages_send', 'POST', { to, body }),

  // Automations
  getAutomations: () => callSaas('/api/automate/saas', 'automations', 'GET'),
  createAutomation: (data: any) => callSaas('/api/automate/saas', 'automations', 'POST', data),
  updateAutomation: (data: any) => callSaas('/api/automate/saas', 'automations', 'PATCH', data),
  deleteAutomation: (id: string) => callSaas('/api/automate/saas', 'automations', 'DELETE', { id }),

  // Chatbot Flows
  getFlows: () => callSaas('/api/automate/saas', 'chatbot_flows', 'GET'),
  createFlow: (data: any) => callSaas('/api/automate/saas', 'chatbot_flows', 'POST', data),
  updateFlow: (data: any) => callSaas('/api/automate/saas', 'chatbot_flows', 'PATCH', data),
  deleteFlow: (id: string) => callSaas('/api/automate/saas', 'chatbot_flows', 'DELETE', { id }),

  // Templates & Campaigns
  getTemplates: () => callSaas('/api/automate/saas', 'templates', 'GET'),
  syncTemplates: () => callSaas('/api/automate/saas', 'templates_sync', 'POST', {}),
  getCampaigns: () => callSaas('/api/automate/saas', 'campaigns', 'GET'),
  createCampaign: (data: any) => callSaas('/api/automate/saas', 'campaigns', 'POST', data),

  // Billing & Support
  getBilling: () => callSaas('/api/automate/saas', 'billing', 'GET'),
  submitManualPayment: (reference_note: string) =>
    callSaas('/api/automate/saas', 'billing_request_manual', 'POST', { reference_note }),
  getSupport: () => callSaas('/api/automate/saas', 'support', 'GET'),
  createTicket: (subject: string, message: string) =>
    callSaas('/api/automate/saas', 'support', 'POST', { subject, message }),
};

export const saasAdminApi = {
  overview: () => callSaas('/api/automate/admin', 'overview', 'GET'),
  clients: () => callSaas('/api/automate/admin', 'clients', 'GET'),
  updateClientStatus: (data: {
    tenant_id: string;
    status: string;
    monthly_price_inr?: number;
    mark_paid?: boolean;
    amount_inr?: number;
    reference_note?: string;
  }) => callSaas('/api/automate/admin', 'client_status', 'POST', data),
  getSettings: () => callSaas('/api/automate/admin', 'settings', 'GET'),
  saveSettings: (data: any) => callSaas('/api/automate/admin', 'settings', 'POST', data),
  auditLogs: () => callSaas('/api/automate/admin', 'audit_logs', 'GET'),
  supportTickets: () => callSaas('/api/automate/admin', 'support_tickets', 'GET'),
  replyTicket: (id: string, status: string, admin_reply: string) =>
    callSaas('/api/automate/admin', 'support_tickets', 'PATCH', { id, status, admin_reply }),
};
