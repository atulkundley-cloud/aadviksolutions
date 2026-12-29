import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  BarChart3,
  MessagesSquare,
  CheckCircle2,
  CreditCard,
  FileText,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  Users,
  Workflow,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { saasApi } from '../../lib/saasApi';
import { Button } from '../../components/ui/Button';

type TabKey =
  | 'overview'
  | 'connection'
  | 'chats'
  | 'contacts'
  | 'automations'
  | 'chatbot'
  | 'templates'
  | 'campaigns'
  | 'broadcasts'
  | 'analytics'
  | 'logs'
  | 'billing'
  | 'settings'
  | 'support';

const NAV_ITEMS: { id: TabKey; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'connection', label: 'WhatsApp Connection', icon: Smartphone },
  { id: 'chats', label: 'Live Chats', icon: MessageSquare },
  { id: 'contacts', label: 'Contacts', icon: Users },
  { id: 'automations', label: 'Automation Builder', icon: Workflow },
  { id: 'chatbot', label: 'Chatbot Builder', icon: MessagesSquare },
  { id: 'templates', label: 'Message Templates', icon: FileText },
  { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
  { id: 'broadcasts', label: 'Broadcast Management', icon: Send },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'logs', label: 'Message Logs', icon: Activity },
  { id: 'billing', label: 'Subscription & Billing', icon: CreditCard },
  { id: 'settings', label: 'Business Settings', icon: Settings },
  { id: 'support', label: 'Help & Support', icon: HelpCircle },
];

export const AutomateDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<TabKey>('overview');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [tenant, setTenant] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [conn, setConn] = useState<any>(null);
  const [stats, setStats] = useState<any>({});
  const [contacts, setContacts] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [automations, setAutomations] = useState<any[]>([]);
  const [flows, setFlows] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [billing, setBilling] = useState<any>(null);
  const [tickets, setTickets] = useState<any[]>([]);

  // Form states
  const [chatPhone, setChatPhone] = useState('');
  const [chatText, setChatText] = useState('');
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cTag, setCTag] = useState('');
  const [ruleName, setRuleName] = useState('');
  const [ruleType, setRuleType] = useState('keyword');
  const [ruleKeywords, setRuleKeywords] = useState('');
  const [ruleReply, setRuleReply] = useState('');
  const [flowName, setFlowName] = useState('');
  const [flowKeyword, setFlowKeyword] = useState('');
  const [flowPrompt, setFlowPrompt] = useState('');
  const [campName, setCampName] = useState('');
  const [campTemplate, setCampTemplate] = useState('');
  const [wabaInput, setWabaInput] = useState('');
  const [phoneIdInput, setPhoneIdInput] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketBody, setTicketBody] = useState('');
  const [payRef, setPayRef] = useState('');

  const flash = (okMsg: string) => {
    setErr('');
    setMsg(okMsg);
  };

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setErr('');
    try {
      if (!supabase) throw new Error('Auth not configured.');
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user) {
        navigate('/aadvik-automate/onboarding');
        return;
      }
      const d = await saasApi.dashboard();
      setTenant(d.tenant);
      setSettings(d.settings);
      setConn(d.whatsapp_connection);
      setStats(d.stats || {});
    } catch (e: any) {
      setErr(e?.message || 'Unable to load workspace. Make sure the SaaS database migration is applied.');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    document.title = 'Client Dashboard — WhatsApp Automation SaaS | Aadvik Solutions';
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (!tenant) return;
    if (tab === 'contacts' || tab === 'campaigns' || tab === 'broadcasts') {
      saasApi.getContacts().then((r) => setContacts(r.contacts || [])).catch(() => {});
    }
    if (tab === 'chats' || tab === 'logs' || tab === 'analytics') {
      saasApi.getMessages().then((r) => setMessages(r.messages || [])).catch(() => {});
    }
    if (tab === 'automations') {
      saasApi.getAutomations().then((r) => setAutomations(r.automations || [])).catch(() => {});
    }
    if (tab === 'chatbot') {
      saasApi.getFlows().then((r) => setFlows(r.flows || [])).catch(() => {});
    }
    if (tab === 'templates' || tab === 'campaigns' || tab === 'broadcasts') {
      saasApi.getTemplates().then((r) => setTemplates(r.templates || [])).catch(() => {});
    }
    if (tab === 'campaigns' || tab === 'broadcasts') {
      saasApi.getCampaigns().then((r) => setCampaigns(r.campaigns || [])).catch(() => {});
    }
    if (tab === 'billing') {
      saasApi.getBilling().then(setBilling).catch(() => {});
    }
    if (tab === 'support') {
      saasApi.getSupport().then((r) => setTickets(r.tickets || [])).catch(() => {});
    }
  }, [tab, tenant]);

  const chatThreads = useMemo(() => {
    const map = new Map<string, { phone: string; name: string; last: any }>();
    for (const m of messages) {
      if (!map.has(m.contact_phone)) {
        map.set(m.contact_phone, { phone: m.contact_phone, name: m.contact_name || m.contact_phone, last: m });
      }
    }
    return Array.from(map.values());
  }, [messages]);

  const activeThreadMessages = useMemo(
    () => messages.filter((m) => m.contact_phone === chatPhone).slice().reverse(),
    [messages, chatPhone]
  );

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    navigate('/aadvik-automate');
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(Boolean).slice(1);
    const parsed = lines.map((line) => {
      const [name, phone, email, tags] = line.split(',').map((s) => s?.trim() || '');
      return { name, phone, email, tags };
    });
    try {
      const res = await saasApi.importContacts(parsed);
      flash(`Imported ${res.imported} contacts!`);
      const r = await saasApi.getContacts();
      setContacts(r.contacts || []);
    } catch (er: any) {
      setErr(er.message);
    }
  };

  if (loading) {
    return <div className="min-h-screen pt-32 text-center text-sm text-slate-500">Loading your workspace...</div>;
  }

  const price = Number(tenant?.monthly_price_inr || settings?.default_monthly_price || 2499);
  const metaNote =
    settings?.meta_charges_note ||
    '₹2,499/month is Aadvik Solutions platform subscription fee. Meta WhatsApp Business API & template messaging charges are billed separately by Meta.';

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm h-fit lg:sticky lg:top-24 space-y-4">
          <div className="px-2 pb-3 border-b border-slate-100">
            <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#EA580C]">
              Client Workspace
            </div>
            <div className="font-bold text-slate-900 text-sm truncate mt-0.5">
              {tenant?.business_name || 'My Business'}
            </div>
            <span className="inline-block mt-1.5 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {tenant?.status || 'onboarding'}
            </span>
          </div>

          <nav className="space-y-0.5 max-h-[60vh] overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setMsg('');
                    setErr('');
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9 space-y-5">
          {msg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{msg}</span>
            </div>
          )}
          {err && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{err}</span>
            </div>
          )}

          {/* 1. OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-extrabold text-slate-950">Dashboard Overview</h1>
                  <p className="text-xs text-slate-500">Live tenant-isolated metrics for {tenant?.business_name}</p>
                </div>
                <Button size="sm" variant="outline" onClick={loadOverview}>
                  <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  ['Total Contacts', stats.total_contacts || 0],
                  ['Incoming Messages', stats.incoming_messages || 0],
                  ['Outgoing Messages', stats.outgoing_messages || 0],
                  ['Automated Replies', stats.automated_replies || 0],
                  ['Active Automations', stats.active_automations || 0],
                  ['Delivered / Read', stats.delivered_messages || 0],
                  ['Failed Messages', stats.failed_messages || 0],
                  ['Campaigns', stats.total_campaigns || 0],
                ].map(([label, val]) => (
                  <div key={String(label)} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                    <div className="text-[11px] font-semibold text-slate-500">{label}</div>
                    <div className="font-display text-2xl font-extrabold text-slate-950 mt-1">{val}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
                  <div className="text-xs font-bold text-slate-500 uppercase">WhatsApp Connection</div>
                  <div className="text-base font-extrabold text-slate-900 capitalize">
                    {conn?.connection_status?.replace(/_/g, ' ') || 'Not connected'}
                  </div>
                  {conn?.display_phone && <div className="text-xs text-slate-600">{conn.display_phone} · Quality: {conn.quality_rating}</div>}
                  <Button size="sm" variant="primary" onClick={() => setTab('connection')}>Manage Connection</Button>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
                  <div className="text-xs font-bold text-slate-500 uppercase">Subscription Status</div>
                  <div className="text-base font-extrabold text-slate-900">
                    ₹{price.toLocaleString('en-IN')}/month · <span className="capitalize text-[#EA580C]">{tenant?.status}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">Meta messaging charges are billed separately by Meta.</p>
                  <Button size="sm" variant="outline" onClick={() => setTab('billing')}>Billing &amp; Invoices</Button>
                </div>
              </div>
            </div>
          )}

          {/* 2. WHATSAPP CONNECTION */}
          {tab === 'connection' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-950">WhatsApp Business Connection</h2>
                  <p className="text-xs text-slate-500">Your own WABA credentials are verified with Meta &amp; encrypted (AES-256-GCM).</p>
                </div>
                <Button size="sm" variant="outline" onClick={async () => {
                  try {
                    const r = await saasApi.verifyWhatsApp();
                    setConn(r.whatsapp_connection);
                    flash('Connection verified with Meta Cloud API!');
                  } catch (e: any) { setErr(e.message); }
                }}>
                  <RefreshCw className="w-3.5 h-3.5 mr-1" /> Re-verify
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200"><strong>Status:</strong> {conn?.connection_status}</div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200"><strong>Display Phone:</strong> {conn?.display_phone || '—'}</div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200"><strong>Quality Rating:</strong> {conn?.quality_rating || 'UNKNOWN'}</div>
              </div>

              <form onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const r = await saasApi.connectWhatsApp({ waba_id: wabaInput, phone_number_id: phoneIdInput, access_token: tokenInput });
                  setConn(r.whatsapp_connection);
                  setTokenInput('');
                  flash('WhatsApp Business Account connected & encrypted!');
                } catch (er: any) { setErr(er.message); }
              }} className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-700">Connect or Rotate Credentials</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <input required value={wabaInput} onChange={(e) => setWabaInput(e.target.value)} placeholder="WABA ID *" className="px-3.5 py-2.5 rounded-xl border border-slate-300" />
                  <input required value={phoneIdInput} onChange={(e) => setPhoneIdInput(e.target.value)} placeholder="Phone Number ID *" className="px-3.5 py-2.5 rounded-xl border border-slate-300" />
                  <input required type="password" value={tokenInput} onChange={(e) => setTokenInput(e.target.value)} placeholder="Permanent Meta Access Token *" className="px-3.5 py-2.5 rounded-xl border border-slate-300 sm:col-span-2" />
                </div>
                <Button type="submit" variant="primary" size="md">Verify &amp; Save Encrypted Token</Button>
              </form>
            </div>
          )}

          {/* 3. LIVE CHATS */}
          {tab === 'chats' && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[520px]">
              <div className="md:col-span-4 border-r border-slate-200 p-3 space-y-1 max-h-[520px] overflow-y-auto">
                <div className="text-xs font-bold text-slate-500 px-2 pb-2">Conversations ({chatThreads.length})</div>
                {chatThreads.length === 0 && <p className="text-xs text-slate-400 px-2">No messages yet.</p>}
                {chatThreads.map((t) => (
                  <button
                    key={t.phone}
                    onClick={() => setChatPhone(t.phone)}
                    className={`w-full text-left p-2.5 rounded-xl text-xs ${chatPhone === t.phone ? 'bg-orange-50 border border-orange-200' : 'hover:bg-slate-50'}`}
                  >
                    <div className="font-bold text-slate-900 truncate">{t.name}</div>
                    <div className="text-slate-500 truncate mt-0.5">{t.last?.body}</div>
                  </button>
                ))}
              </div>
              <div className="md:col-span-8 flex flex-col">
                <div className="p-3.5 border-b border-slate-200 text-xs font-bold text-slate-800">
                  {chatPhone ? `Chat with ${chatPhone}` : 'Select a conversation or enter a number below'}
                </div>
                <div className="flex-1 p-4 space-y-2 overflow-y-auto max-h-[380px] bg-slate-50">
                  {activeThreadMessages.map((m) => (
                    <div key={m.id} className={`flex ${m.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[78%] px-3.5 py-2 rounded-2xl text-xs ${m.direction === 'outbound' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-800'}`}>
                        <div>{m.body}</div>
                        <div className="text-[10px] opacity-60 mt-1">{m.source} · {m.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  if (!chatPhone || !chatText.trim()) return;
                  try {
                    await saasApi.sendMessage(chatPhone, chatText.trim());
                    setChatText('');
                    const r = await saasApi.getMessages();
                    setMessages(r.messages || []);
                    flash('Message sent via your WhatsApp Business number!');
                  } catch (er: any) { setErr(er.message); }
                }} className="p-3 border-t border-slate-200 flex gap-2">
                  <input value={chatPhone} onChange={(e) => setChatPhone(e.target.value)} placeholder="91..." className="w-36 px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                  <input value={chatText} onChange={(e) => setChatText(e.target.value)} placeholder="Type reply..." className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                  <Button type="submit" size="sm" variant="primary"><Send className="w-3.5 h-3.5" /></Button>
                </form>
              </div>
            </div>
          )}

          {/* 4. CONTACTS CRM */}
          {tab === 'contacts' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="font-display text-xl font-bold text-slate-950">Contacts CRM ({contacts.length})</h2>
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer hover:bg-slate-50">
                  <Upload className="w-3.5 h-3.5" /> Import CSV
                  <input type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
                </label>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await saasApi.saveContact({ name: cName, phone: cPhone, tags: cTag ? [cTag] : [] });
                  setCName(''); setCPhone(''); setCTag('');
                  const r = await saasApi.getContacts();
                  setContacts(r.contacts || []);
                  flash('Contact saved.');
                } catch (er: any) { setErr(er.message); }
              }} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                <input required value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Name" className="px-3 py-2 rounded-xl border border-slate-300" />
                <input required value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="WhatsApp 91..." className="px-3 py-2 rounded-xl border border-slate-300" />
                <input value={cTag} onChange={(e) => setCTag(e.target.value)} placeholder="Tag (e.g. lead)" className="px-3 py-2 rounded-xl border border-slate-300" />
                <Button type="submit" size="sm" variant="primary"><Plus className="w-3.5 h-3.5 mr-1" /> Add Contact</Button>
              </form>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-slate-500 border-b border-slate-200">
                    <tr><th className="py-2">Name</th><th>Phone</th><th>Tags</th><th>Opt-in</th><th className="text-right">Action</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {contacts.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 font-semibold">{c.name || '—'}</td>
                        <td className="font-mono">{c.phone}</td>
                        <td>{(c.tags || []).join(', ') || '—'}</td>
                        <td>{c.opt_in_status ? <span className="text-emerald-700 font-bold">Opted In</span> : <span className="text-rose-600 font-bold">Opted Out</span>}</td>
                        <td className="text-right">
                          <button onClick={async () => { await saasApi.deleteContact(c.id); setContacts((p) => p.filter((x) => x.id !== c.id)); }} className="text-rose-500"><Trash2 className="w-3.5 h-3.5 inline" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. AUTOMATION BUILDER */}
          {tab === 'automations' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950">No-Code Automation Builder</h2>
                <p className="text-xs text-slate-500">Trigger → Condition → Action → WhatsApp Response. Runs live on incoming webhook events.</p>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await saasApi.createAutomation({
                    name: ruleName,
                    type: ruleType,
                    trigger_config: { keywords: ruleKeywords.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean), match_type: 'contains' },
                    response_text: ruleReply,
                    is_active: true,
                  });
                  setRuleName(''); setRuleKeywords(''); setRuleReply('');
                  const r = await saasApi.getAutomations();
                  setAutomations(r.automations || []);
                  flash('Automation rule created & activated!');
                } catch (er: any) { setErr(er.message); }
              }} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input required value={ruleName} onChange={(e) => setRuleName(e.target.value)} placeholder="Rule Name (e.g. Price Enquiry)" className="px-3 py-2 rounded-xl border border-slate-300 bg-white" />
                  <select value={ruleType} onChange={(e) => setRuleType(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 bg-white">
                    {['welcome', 'default', 'keyword', 'faq', 'business_hours', 'away', 'lead', 'product', 'appointment', 'order', 'followup'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <input value={ruleKeywords} onChange={(e) => setRuleKeywords(e.target.value)} placeholder="Keywords (comma separated)" className="px-3 py-2 rounded-xl border border-slate-300 bg-white" />
                </div>
                <textarea required rows={2} value={ruleReply} onChange={(e) => setRuleReply(e.target.value)} placeholder="Automated reply text (supports {{name}} and {{business}})" className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white" />
                <Button type="submit" size="sm" variant="primary"><Plus className="w-3.5 h-3.5 mr-1" /> Create Automation</Button>
              </form>
              <div className="space-y-2.5">
                {automations.map((r) => (
                  <div key={r.id} className="p-4 rounded-xl border border-slate-200 flex flex-wrap justify-between items-start gap-3 text-xs">
                    <div className="space-y-1 flex-1">
                      <div className="font-bold text-slate-900">{r.name} <span className="ml-1.5 px-2 py-0.5 rounded-full bg-orange-50 text-[#EA580C] uppercase text-[10px]">{r.type}</span></div>
                      <div className="text-slate-600">{r.response_text}</div>
                      <div className="text-[11px] text-slate-400">Hits: {r.hit_count || 0}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={async () => { await saasApi.updateAutomation({ id: r.id, is_active: !r.is_active }); const list = await saasApi.getAutomations(); setAutomations(list.automations || []); }} className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${r.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                        {r.is_active ? 'Active' : 'Paused'}
                      </button>
                      <button onClick={async () => { await saasApi.deleteAutomation(r.id); setAutomations((p) => p.filter((x) => x.id !== r.id)); }} className="text-rose-500"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. CHATBOT BUILDER */}
          {tab === 'chatbot' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-950">Interactive Chatbot Builder</h2>
              <form onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await saasApi.createFlow({
                    name: flowName,
                    trigger_keyword: flowKeyword,
                    nodes: [{ id: 'start', type: 'text', text: flowPrompt }],
                    is_active: true,
                  });
                  setFlowName(''); setFlowKeyword(''); setFlowPrompt('');
                  const r = await saasApi.getFlows();
                  setFlows(r.flows || []);
                  flash('Chatbot flow saved!');
                } catch (er: any) { setErr(er.message); }
              }} className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <input required value={flowName} onChange={(e) => setFlowName(e.target.value)} placeholder="Flow Name" className="px-3 py-2 rounded-xl border border-slate-300" />
                <input required value={flowKeyword} onChange={(e) => setFlowKeyword(e.target.value)} placeholder="Trigger Keyword" className="px-3 py-2 rounded-xl border border-slate-300" />
                <input required value={flowPrompt} onChange={(e) => setFlowPrompt(e.target.value)} placeholder="Opening Prompt" className="px-3 py-2 rounded-xl border border-slate-300" />
                <Button type="submit" size="sm" variant="primary" className="sm:col-span-3">Save Chatbot Flow</Button>
              </form>
              <div className="space-y-2">
                {flows.map((f) => (
                  <div key={f.id} className="p-3.5 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
                    <div><strong>{f.name}</strong> · trigger: <code>{f.trigger_keyword}</code></div>
                    <button onClick={async () => { await saasApi.deleteFlow(f.id); setFlows((p) => p.filter((x) => x.id !== f.id)); }} className="text-rose-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. TEMPLATES */}
          {tab === 'templates' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-display text-xl font-bold text-slate-950">Meta Message Templates</h2>
                <Button size="sm" variant="primary" onClick={async () => {
                  try {
                    const r = await saasApi.syncTemplates();
                    flash(`Synced ${r.synced} templates from Meta WABA!`);
                    const list = await saasApi.getTemplates();
                    setTemplates(list.templates || []);
                  } catch (er: any) { setErr(er.message); }
                }}><RefreshCw className="w-3.5 h-3.5 mr-1" /> Sync from Meta</Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {templates.map((t) => (
                  <div key={t.id} className="p-4 rounded-xl border border-slate-200">
                    <div className="flex justify-between"><strong className="font-mono">{t.name}</strong><span className="uppercase text-[10px] font-bold text-emerald-700">{t.status}</span></div>
                    <div className="text-slate-500 mt-1">{t.category} · {t.language}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8 & 9. CAMPAIGNS & BROADCASTS */}
          {(tab === 'campaigns' || tab === 'broadcasts') && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-950">{tab === 'campaigns' ? 'Campaigns' : 'Broadcast Management'}</h2>
              <p className="text-xs text-slate-500">Only Meta-approved templates sent to opted-in contacts are permitted.</p>
              <form onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await saasApi.createCampaign({ name: campName, template_name: campTemplate });
                  setCampName(''); setCampTemplate('');
                  const r = await saasApi.getCampaigns();
                  setCampaigns(r.campaigns || []);
                  flash('Campaign draft created.');
                } catch (er: any) { setErr(er.message); }
              }} className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <input required value={campName} onChange={(e) => setCampName(e.target.value)} placeholder="Campaign Name" className="px-3 py-2 rounded-xl border border-slate-300" />
                <input required value={campTemplate} onChange={(e) => setCampTemplate(e.target.value)} placeholder="Approved Template Name" className="px-3 py-2 rounded-xl border border-slate-300" />
                <Button type="submit" size="sm" variant="primary">Create Campaign</Button>
              </form>
              <div className="space-y-2 text-xs">
                {campaigns.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-xl border border-slate-200 flex justify-between">
                    <div><strong>{c.name}</strong> · {c.template_name}</div>
                    <span className="uppercase font-bold text-[#EA580C]">{c.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 10. ANALYTICS */}
          {tab === 'analytics' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-950">Analytics &amp; Delivery Reports</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border"><strong>Inbound:</strong> {stats.incoming_messages || 0}</div>
                <div className="p-4 rounded-xl bg-slate-50 border"><strong>Outbound:</strong> {stats.outgoing_messages || 0}</div>
                <div className="p-4 rounded-xl bg-slate-50 border"><strong>Delivered/Read:</strong> {stats.delivered_messages || 0}</div>
                <div className="p-4 rounded-xl bg-slate-50 border"><strong>Failed:</strong> {stats.failed_messages || 0}</div>
              </div>
            </div>
          )}

          {/* 11. MESSAGE LOGS */}
          {tab === 'logs' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 overflow-x-auto">
              <h2 className="font-display text-xl font-bold text-slate-950">Message Logs ({messages.length})</h2>
              <table className="w-full text-xs text-left">
                <thead className="border-b text-slate-500"><tr><th className="py-2">Time</th><th>Phone</th><th>Dir</th><th>Source</th><th>Status</th><th>Preview</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {messages.slice(0, 100).map((m) => (
                    <tr key={m.id}>
                      <td className="py-2 whitespace-nowrap">{new Date(m.created_at).toLocaleString()}</td>
                      <td className="font-mono">{m.contact_phone}</td>
                      <td>{m.direction}</td>
                      <td>{m.source}</td>
                      <td className="font-bold">{m.status}</td>
                      <td className="max-w-xs truncate">{m.body}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 12. SUBSCRIPTION & BILLING */}
          {tab === 'billing' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-slate-950">Subscription &amp; Billing</h2>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{metaNote}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200">
                <div>
                  <div className="font-bold text-slate-900">WhatsApp Business Automation Plan</div>
                  <div className="text-xs text-slate-500">Status: <strong className="capitalize">{tenant?.status}</strong></div>
                </div>
                <div className="font-display text-3xl font-extrabold text-slate-950">₹{price.toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-500">/mo</span></div>
              </div>
              <div className="flex gap-2">
                <input value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="Enter UPI / Bank UTR reference" className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                <Button size="sm" variant="primary" onClick={async () => {
                  try {
                    await saasApi.submitManualPayment(payRef);
                    setPayRef('');
                    const b = await saasApi.getBilling();
                    setBilling(b);
                    flash('Payment reference submitted for verification.');
                  } catch (er: any) { setErr(er.message); }
                }}>Submit Payment Ref</Button>
              </div>
              {billing?.invoices?.length > 0 && (
                <div className="space-y-2 text-xs">
                  <div className="font-bold text-slate-700">Invoices</div>
                  {billing.invoices.map((inv: any) => (
                    <div key={inv.id} className="p-3 rounded-xl border border-slate-200 flex justify-between">
                      <span><strong>{inv.invoice_number}</strong> · ₹{inv.total_inr}</span>
                      <span className="text-slate-500">{new Date(inv.issued_at).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 13. BUSINESS SETTINGS */}
          {tab === 'settings' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-950">Business Settings</h2>
              <p className="text-xs text-slate-600">Business: <strong>{tenant?.business_name}</strong> · Industry: <strong>{tenant?.industry}</strong></p>
              <Link to="/aadvik-automate/onboarding" className="inline-flex text-xs font-bold text-[#EA580C] hover:underline">
                Re-open Onboarding Wizard →
              </Link>
            </div>
          )}

          {/* 14. HELP & SUPPORT */}
          {tab === 'support' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-950">Help &amp; Support</h2>
              <form onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await saasApi.createTicket(ticketSubject, ticketBody);
                  setTicketSubject(''); setTicketBody('');
                  const r = await saasApi.getSupport();
                  setTickets(r.tickets || []);
                  flash('Support ticket submitted!');
                } catch (er: any) { setErr(er.message); }
              }} className="space-y-2 text-xs">
                <input required value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} placeholder="Subject" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                <textarea required rows={3} value={ticketBody} onChange={(e) => setTicketBody(e.target.value)} placeholder="How can our team help?" className="w-full px-3 py-2 rounded-xl border border-slate-300" />
                <Button type="submit" size="sm" variant="primary">Submit Ticket</Button>
              </form>
              <div className="space-y-2 text-xs">
                {tickets.map((t) => (
                  <div key={t.id} className="p-3.5 rounded-xl border border-slate-200">
                    <div className="flex justify-between"><strong>{t.subject}</strong><span className="uppercase text-[10px] font-bold">{t.status}</span></div>
                    <p className="text-slate-600 mt-1">{t.message}</p>
                    {t.admin_reply && <p className="mt-2 p-2 rounded bg-emerald-50 text-emerald-900"><strong>Reply:</strong> {t.admin_reply}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
