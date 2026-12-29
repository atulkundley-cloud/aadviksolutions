import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageSquare,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  User,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { WhatsAppBulkComposer } from '../../components/admin/WhatsAppBulkComposer';

interface WhatsAppStatusResponse {
  ok: boolean;
  brand: string;
  business_number: string;
  webhook_url: string;
  legal_urls: {
    privacy_policy: string;
    terms_of_service: string;
    data_deletion: string;
  };
  graph_version: string;
  live_ready: boolean;
  tech_provider_ready: boolean;
  configured: Record<string, boolean>;
}

interface WaMessageRow {
  id: string;
  wa_message_id: string | null;
  contact_phone: string;
  contact_name: string | null;
  direction: 'inbound' | 'outbound';
  message_type: string;
  body: string;
  source: 'customer' | 'ai' | 'bot_menu' | 'admin';
  status: string;
  created_at: string;
}

interface ConversationSummary {
  phone: string;
  name: string;
  lastMessage: string;
  lastTime: string;
  lastSource: WaMessageRow['source'];
  count: number;
  messages: WaMessageRow[];
}

const FLAG_LABELS: Record<string, string> = {
  meta_app_id: 'Meta App ID (1591610159394028)',
  meta_app_secret: 'Meta App Secret (HMAC Webhook Verification)',
  meta_webhook_verify_token: 'Webhook Verify Token',
  meta_access_token: 'System User Permanent Access Token',
  meta_phone_number_id: 'Phone Number ID (1535053409696700)',
  meta_waba_id: 'WABA ID (3748038662018094)',
  gemini_ai_replies: 'Gemini AI Auto-Replies',
  inbox_storage: 'Supabase Inbox Storage (Service Role Key)',
};

function formatTimeShort(iso: string) {
  try {
    const d = new Date(iso);
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    return sameDay
      ? d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  } catch {
    return '';
  }
}

export const AdminOwnWhatsAppPage: React.FC = () => {
  const [tab, setTab] = useState<'inbox' | 'compose' | 'status'>('inbox');
  const [status, setStatus] = useState<WhatsAppStatusResponse | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [statusError, setStatusError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  // Inbox state
  const [rows, setRows] = useState<WaMessageRow[]>([]);
  const [loadingInbox, setLoadingInbox] = useState(true);
  const [inboxError, setInboxError] = useState('');
  const [missingTable, setMissingTable] = useState(false);
  const [selectedPhone, setSelectedPhone] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadStatus = useCallback(async () => {
    setLoadingStatus(true);
    setStatusError('');
    try {
      const resp = await fetch('/api/whatsapp/status', { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = (await resp.json()) as WhatsAppStatusResponse;
      setStatus(data);
    } catch (err: any) {
      setStatusError(err?.message || 'Unable to reach /api/whatsapp/status');
    } finally {
      setLoadingStatus(false);
    }
  }, []);

  const loadInbox = useCallback(async (silent = false) => {
    if (!supabase) {
      setLoadingInbox(false);
      setInboxError('Supabase is not connected in this environment.');
      return;
    }
    if (!silent) setLoadingInbox(true);
    setInboxError('');
    setMissingTable(false);
    try {
      const { data, error } = await supabase
        .from('whatsapp_messages')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(400);

      if (error) {
        if (error.message?.toLowerCase().includes('whatsapp_messages')) {
          setMissingTable(true);
        } else {
          setInboxError(error.message);
        }
        return;
      }

      setRows((data || []) as WaMessageRow[]);
    } catch (err: any) {
      setInboxError(err?.message || 'Failed to load inbox messages.');
    } finally {
      if (!silent) setLoadingInbox(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
    loadInbox();
  }, [loadStatus, loadInbox]);

  // Auto-refresh inbox every 15s while on the inbox tab
  useEffect(() => {
    if (tab !== 'inbox') return;
    const id = window.setInterval(() => loadInbox(true), 15000);
    return () => window.clearInterval(id);
  }, [tab, loadInbox]);

  const conversations: ConversationSummary[] = useMemo(() => {
    const map = new Map<string, ConversationSummary>();
    // rows arrive newest-first
    for (const r of rows) {
      const existing = map.get(r.contact_phone);
      if (!existing) {
        map.set(r.contact_phone, {
          phone: r.contact_phone,
          name: r.contact_name || `+${r.contact_phone}`,
          lastMessage: r.body,
          lastTime: r.created_at,
          lastSource: r.source,
          count: 1,
          messages: [r],
        });
      } else {
        if (existing.name.startsWith('+') && r.contact_name) {
          existing.name = r.contact_name;
        }
        existing.count += 1;
        existing.messages.push(r);
      }
    }
    return Array.from(map.values()).map((c) => ({
      ...c,
      messages: [...c.messages].reverse(), // oldest -> newest inside thread
    }));
  }, [rows]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.phone === selectedPhone) || null,
    [conversations, selectedPhone]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages.length]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || !replyText.trim() || !supabase) return;

    setSending(true);
    setSendError('');
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('Admin session expired. Please sign in again.');
      }

      const resp = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          to: activeConversation.phone,
          text: replyText.trim(),
          contact_name: activeConversation.name.startsWith('+')
            ? null
            : activeConversation.name,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || `Send failed (HTTP ${resp.status})`);
      }

      setReplyText('');
      await loadInbox(true);
    } catch (err: any) {
      setSendError(err?.message || 'Failed to send reply.');
    } finally {
      setSending(false);
    }
  };

  const copyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(''), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C] mb-1">
            Official Meta Cloud API • +91 75662 45566
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
            Own WhatsApp Automation
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            View incoming customer chats on mobile or desktop and reply directly from <strong>+91 75662 45566</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
            <button
              type="button"
              onClick={() => setTab('inbox')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                tab === 'inbox'
                  ? 'bg-[#FF6B00] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Live Inbox ({conversations.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('compose')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                tab === 'compose'
                  ? 'bg-[#FF6B00] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send / Bulk</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('status')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                tab === 'status'
                  ? 'bg-[#FF6B00] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>API Status &amp; URLs</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              loadStatus();
              loadInbox();
            }}
            className="p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 shadow-sm"
            aria-label="Refresh"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loadingInbox || loadingStatus ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* SEND / BULK COMPOSE TAB */}
      {tab === 'compose' && (
        <WhatsAppBulkComposer onSent={() => loadInbox(true)} />
      )}

      {/* LIVE INBOX TAB */}
      {tab === 'inbox' && (
        <div className="space-y-4">
          {missingTable && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-sm text-amber-900 space-y-2">
              <div className="font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>One-time setup: Create `whatsapp_messages` table in Supabase</span>
              </div>
              <p className="text-xs leading-relaxed">
                Run <code>supabase/migrations/20261225000000_whatsapp_inbox.sql</code> in Supabase SQL Editor and add{' '}
                <code>SUPABASE_SERVICE_ROLE_KEY</code> in Vercel Environment Variables (then redeploy) so every incoming message is saved automatically.
              </p>
            </div>
          )}

          {!missingTable && status && !status.configured?.inbox_storage && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Tip:</strong> Add <code>SUPABASE_SERVICE_ROLE_KEY</code> in Vercel Environment Variables and redeploy so new incoming customer messages save automatically into this Live Inbox.
              </span>
            </div>
          )}

          {inboxError && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{inboxError}</span>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
            {/* Left Conversation List (hidden on mobile when a chat is open) */}
            <div
              className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col ${
                selectedPhone ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <div className="px-4 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Conversations
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  Auto-refresh 15s
                </span>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[500px]">
                {loadingInbox && conversations.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    Loading conversations...
                  </div>
                ) : conversations.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                    <div className="text-sm font-bold text-slate-800">No messages yet</div>
                    <p className="text-xs text-slate-500">
                      Send &ldquo;Hi&rdquo; to <strong>+91 75662 45566</strong> on WhatsApp to see it appear here.
                    </p>
                  </div>
                ) : (
                  conversations.map((conv) => {
                    const isActive = conv.phone === selectedPhone;
                    return (
                      <button
                        key={conv.phone}
                        type="button"
                        onClick={() => {
                          setSelectedPhone(conv.phone);
                          setSendError('');
                        }}
                        className={`w-full text-left px-4 py-3.5 transition-colors flex items-start gap-3 ${
                          isActive ? 'bg-orange-50' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-full bg-orange-100 border border-orange-200 flex items-center justify-center text-[#EA580C] shrink-0">
                          <User className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-slate-900 truncate">
                              {conv.name}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium shrink-0">
                              {formatTimeShort(conv.lastTime)}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 truncate mt-0.5">
                            +{conv.phone}
                          </div>
                          <div className="text-xs text-slate-600 truncate mt-1">
                            {conv.lastSource === 'ai' ? 'AI: ' : conv.lastSource === 'admin' ? 'You: ' : ''}
                            {conv.lastMessage}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Active Chat Thread */}
            <div
              className={`lg:col-span-8 flex flex-col bg-[#F8FAFC] ${
                selectedPhone ? 'flex' : 'hidden lg:flex'
              }`}
            >
              {!activeConversation ? (
                <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-2">
                  <MessageSquare className="w-10 h-10 text-slate-300" />
                  <h2 className="text-base font-bold text-slate-800">Select a conversation</h2>
                  <p className="text-xs text-slate-500 max-w-xs">
                    Pick any customer on the left to read their full chat history and send a direct WhatsApp reply.
                  </p>
                </div>
              ) : (
                <>
                  {/* Chat Header */}
                  <div className="px-4 py-3.5 bg-white border-b border-slate-200 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedPhone(null)}
                        className="lg:hidden p-1.5 rounded-lg bg-slate-100 text-slate-700"
                        aria-label="Back to conversations"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <div className="w-9 h-9 rounded-full bg-orange-100 border border-orange-200 flex items-center justify-center text-[#EA580C] shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {activeConversation.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          +{activeConversation.phone} • {activeConversation.count} messages
                        </div>
                      </div>
                    </div>

                    <a
                      href={`https://wa.me/${activeConversation.phone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-[#EA580C] hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      <span>Open WA</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  {/* Messages Scroll Area */}
                  <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 max-h-[400px]">
                    {activeConversation.messages.map((msg) => {
                      const isOutbound = msg.direction === 'outbound';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isOutbound ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-sm whitespace-pre-wrap break-words ${
                              isOutbound
                                ? 'bg-[#FFF3E8] border border-orange-200 text-slate-900 rounded-br-sm'
                                : 'bg-white border border-slate-200 text-slate-900 rounded-bl-sm'
                            }`}
                          >
                            {msg.body}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1 px-1 flex items-center gap-1.5">
                            {isOutbound && (
                              <span className="uppercase font-bold text-[#EA580C]">
                                {msg.source === 'ai'
                                  ? 'AI'
                                  : msg.source === 'bot_menu'
                                    ? 'Menu'
                                    : 'Admin'}
                              </span>
                            )}
                            <span>{formatTimeShort(msg.created_at)}</span>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Manual Reply Composer */}
                  <form
                    onSubmit={handleSendReply}
                    className="p-3 sm:p-4 bg-white border-t border-slate-200 space-y-2"
                  >
                    {sendError && (
                      <div className="text-[11px] text-red-600 font-medium px-1">
                        {sendError}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={`Reply to ${activeConversation.name}...`}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-orange-100"
                      />
                      <button
                        type="submit"
                        disabled={sending || !replyText.trim()}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white text-xs font-bold disabled:opacity-50 transition-colors shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{sending ? 'Sending...' : 'Send'}</span>
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* API STATUS & URLS TAB */}
      {tab === 'status' && (
        <div className="space-y-6">
          {statusError && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{statusError}</span>
            </div>
          )}

          {/* Top Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-1.5">
              <div className="text-[10.5px] uppercase tracking-wider text-slate-500 font-bold">
                Live Auto-Reply Status
              </div>
              <div className="flex items-center gap-2 text-lg font-extrabold">
                {status?.live_ready ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span className="text-emerald-700">LIVE &amp; READY</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                    <span className="text-amber-700">
                      {loadingStatus ? 'Checking...' : 'Needs Config'}
                    </span>
                  </>
                )}
              </div>
              <div className="text-xs text-slate-500">
                Number: {status?.business_number || '+91 75662 45566'}
              </div>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-1.5">
              <div className="text-[10.5px] uppercase tracking-wider text-slate-500 font-bold">
                Webhook HMAC Security
              </div>
              <div className="flex items-center gap-2 text-lg font-extrabold">
                {status?.tech_provider_ready ? (
                  <>
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <span className="text-emerald-700">Verified</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                    <span className="text-amber-700">Add App Secret</span>
                  </>
                )}
              </div>
              <div className="text-xs text-slate-500">
                Graph API: {status?.graph_version || 'v21.0'}
              </div>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 space-y-2.5">
              <div className="text-[10.5px] uppercase tracking-wider text-slate-500 font-bold">
                Quick Live Test
              </div>
              <a
                href="https://wa.me/917566245566?text=Hi"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white text-xs font-bold transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Send &ldquo;Hi&rdquo; to +91 75662 45566</span>
              </a>
            </div>
          </div>

          {/* Environment Variable Flags */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Production Configuration Checklist</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Object.entries(FLAG_LABELS).map(([key, label]) => {
                const ok = Boolean(status?.configured?.[key]);
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <span className="text-xs font-semibold text-slate-800">{label}</span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        ok
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {loadingStatus ? '...' : ok ? 'Active' : 'Missing'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Copyable Endpoints */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Official Webhook &amp; Compliance URLs
            </h2>
            <div className="space-y-2.5">
              {[
                { key: 'webhook', label: 'Meta Webhook Callback URL', val: 'https://www.aadvik.solutions/api/webhooks/whatsapp' },
                { key: 'privacy', label: 'Privacy Policy URL', val: 'https://www.aadvik.solutions/privacy-policy' },
                { key: 'terms', label: 'Terms of Service URL', val: 'https://www.aadvik.solutions/terms-of-service' },
                { key: 'deletion', label: 'Data Deletion URL', val: 'https://www.aadvik.solutions/data-deletion' },
              ].map((row) => (
                <div
                  key={row.key}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {row.label}
                    </div>
                    <div className="text-xs text-slate-800 font-mono truncate">{row.val}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(row.key, row.val)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800 shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedKey === row.key ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* External Consoles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Meta App Dashboard', href: 'https://developers.facebook.com/apps/1591610159394028/settings/basic/', external: true },
              { label: 'WhatsApp Manager Profile', href: 'https://business.facebook.com/latest/whatsapp_manager/phone_numbers/?business_id=1543992457370758&tab=phone-numbers&asset_id=3748038662018094', external: true },
              { label: 'Vercel Env Variables', href: 'https://vercel.com/atulkundley-gmailcoms-projects/aadviksolutions/settings/environment-variables', external: true },
              { label: 'Interactive Demo Console', href: '/services/whatsapp-automation/demo', external: false },
            ].map((item) =>
              item.external ? (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 px-4 py-3.5 rounded-xl bg-white hover:bg-orange-50/40 border border-slate-200 hover:border-[#FF6B00]/50 text-xs font-semibold text-slate-800 shadow-sm transition-colors"
                >
                  <span>{item.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={item.href}
                  className="flex items-center justify-between gap-2 px-4 py-3.5 rounded-xl bg-white hover:bg-orange-50/40 border border-slate-200 hover:border-[#FF6B00]/50 text-xs font-semibold text-slate-800 shadow-sm transition-colors"
                >
                  <span>{item.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
                </Link>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};
