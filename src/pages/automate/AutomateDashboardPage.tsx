import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Workflow,
  Megaphone,
  CreditCard,
  HelpCircle,
  Download,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useBgiAuth } from '../../context/BgiAuthContext';
import { automateApi } from '../../lib/automateApi';
import { Button } from '../../components/ui/Button';

type DashTab = 'overview' | 'kb' | 'contacts' | 'workflows' | 'campaigns' | 'billing' | 'support';

export const AutomateDashboardPage: React.FC = () => {
  const { user, loading: authLoading } = useBgiAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<DashTab>('overview');
  const [data, setData] = useState<any | null>(null);
  const [toast, setToast] = useState('');
  const [kbForm, setKbForm] = useState({ entry_type: 'faq', title: '', content: '' });
  const [contactForm, setContactForm] = useState({ name: '', phone: '', tag: 'Lead' });
  const [wfForm, setWfForm] = useState({ name: '', trigger_keyword: '', response_text: '' });
  const [cmpForm, setCmpForm] = useState({ name: '', template_name: 'approved_offer', audience_tag: 'All Opted-in' });
  const [tkForm, setTkForm] = useState({ subject: '', message: '' });
  const [order, setOrder] = useState<any | null>(null);

  const load = () => automateApi.getDashboard().then(setData).catch(() => {});

  useEffect(() => {
    document.title = 'Client Dashboard — Aadvik Automate';
    if (!authLoading && !user) {
      navigate('/business-consulting/login');
      return;
    }
    if (user) load();
  }, [user, authLoading, navigate]);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 2800);
  };

  if (authLoading || !data) {
    return <div className="min-h-screen pt-32 text-center text-sm text-slate-500">Loading Aadvik Automate dashboard...</div>;
  }

  const { tenant, trial_summary: ts, whatsapp_connection: wa, integrations_status: integ } = data;
  const pct = Math.min(100, Math.round((ts.messages_used / Math.max(1, ts.messages_limit)) * 100));

  const tabs: { id: DashTab; label: string; icon: any }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'kb', label: 'AI Knowledge', icon: BookOpen },
    { id: 'contacts', label: 'Contacts', icon: Users },
    { id: 'workflows', label: 'Workflows', icon: Workflow },
    { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
    { id: 'billing', label: 'Billing & GST', icon: CreditCard },
    { id: 'support', label: 'Support', icon: HelpCircle },
  ];

  const handleExport = async () => {
    const exp = await automateApi.exportAccount();
    const blob = new Blob([JSON.stringify(exp, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aadvik-automate-export-${tenant.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Account data exported as JSON.');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">Aadvik Automate · Client Console</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">{tenant.business_name}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
              tenant.status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : tenant.status === 'trial_expired' ? 'bg-rose-50 text-rose-700 border border-rose-200'
                : 'bg-orange-50 text-[#EA580C] border border-orange-200'
            }`}>
              {tenant.status.replace('_', ' ')}
            </span>
            <Button variant="outline" size="sm" onClick={handleExport}><Download className="w-3.5 h-3.5" /> Export Data</Button>
          </div>
        </div>

        {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">{toast}</div>}

        {/* Trial Warning / Expiry Banners */}
        {tenant.status === 'trial_expired' && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-900">
            <span className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              Trial expired or 1,000-message cap reached. Automated messaging is paused — all data, workflows &amp; contacts are safely preserved.
            </span>
            <Button size="sm" variant="primary" onClick={() => setTab('billing')}>Upgrade to Resume</Button>
          </div>
        )}
        {tenant.status === 'trial' && (ts.warning_900 || ts.warning_700) && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            {ts.warning_900 ? `Urgent: ${ts.messages_used}/${ts.messages_limit} trial messages used.` : `Heads up: ${ts.messages_used}/${ts.messages_limit} trial messages used.`}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border ${tab === t.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'}`}>
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <p className="text-xs font-semibold text-slate-500">Trial Messages Used</p>
                <p className="font-display text-3xl font-bold text-slate-950 mt-1">{ts.messages_used} <span className="text-sm font-normal text-slate-400">/ {ts.messages_limit}</span></p>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden mt-3">
                  <div className={`h-full transition-all ${pct >= 90 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-500' : 'bg-[#FF6B00]'}`} style={{ width: `${pct}%` }} />
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">{ts.messages_remaining} remaining · Warnings at 700 &amp; 900</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <p className="text-xs font-semibold text-slate-500">Trial Days Remaining</p>
                <p className="font-display text-3xl font-bold text-slate-950 mt-1">{tenant.status === 'active' ? 'Paid' : `${ts.days_remaining} Days`}</p>
                <p className="text-[11px] text-slate-500 mt-2">7 days or 1,000 messages, whichever comes first.</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <p className="text-xs font-semibold text-slate-500">Meta Cloud API Status</p>
                <p className="text-sm font-bold text-slate-900 mt-2 flex items-center gap-1.5">
                  <ShieldCheck className={`w-4 h-4 ${integ.meta_cloud_api ? 'text-emerald-600' : 'text-amber-500'}`} />
                  {integ.meta_cloud_api ? 'Connected' : 'Pending Meta Credentials'}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">WABA: {wa?.waba_id || 'Not linked yet'}</p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-sm text-slate-900">Test Trial Metering Engine (Sandbox)</h2>
                <p className="text-xs text-slate-500">Simulate metered messages to verify the 700 / 900 warning alerts and 1,000-message auto-pause.</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={async () => { const r = await automateApi.sendTestMessages(100); notify(r.result?.blocked ? r.result.reason : r.result?.warning || '100 metered events recorded.'); load(); }}>+100 Msgs</Button>
                <Button size="sm" variant="outline" onClick={async () => { const r = await automateApi.sendTestMessages(200); notify(r.result?.blocked ? r.result.reason : r.result?.warning || '200 metered events recorded.'); load(); }}>+200 Msgs</Button>
              </div>
            </div>
          </div>
        )}

        {tab === 'kb' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-slate-900">AI Knowledge Base &amp; FAQs</h2>
            <form onSubmit={async (e) => { e.preventDefault(); await automateApi.addKnowledgeBase(kbForm); setKbForm({ entry_type: 'faq', title: '', content: '' }); notify('Added to knowledge base.'); load(); }} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select value={kbForm.entry_type} onChange={(e) => setKbForm({ ...kbForm, entry_type: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white">
                  <option value="faq">FAQ</option><option value="product">Product</option><option value="service">Service</option><option value="policy">Policy</option>
                </select>
                <input required placeholder="Title" value={kbForm.title} onChange={(e) => setKbForm({ ...kbForm, title: e.target.value })} className="sm:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-300" />
              </div>
              <textarea required rows={2} placeholder="Approved answer or business info..." value={kbForm.content} onChange={(e) => setKbForm({ ...kbForm, content: e.target.value })} className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300" />
              <Button type="submit" size="sm" variant="primary">Add Entry</Button>
            </form>
            <div className="divide-y divide-slate-100 text-xs">
              {(data.knowledge_base || []).map((k: any) => <div key={k.id} className="py-2.5"><strong>[{k.entry_type}] {k.title}:</strong> {k.content}</div>)}
            </div>
          </div>
        )}

        {tab === 'contacts' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-slate-900">Contacts &amp; Leads</h2>
            <form onSubmit={async (e) => { e.preventDefault(); await automateApi.addContact(contactForm); setContactForm({ name: '', phone: '', tag: 'Lead' }); notify('Contact added.'); load(); }} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input required placeholder="Name" value={contactForm.name} onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300" />
              <input required placeholder="Mobile" value={contactForm.phone} onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300" />
              <input placeholder="Tag" value={contactForm.tag} onChange={(e) => setContactForm({ ...contactForm, tag: e.target.value })} className="px-3 py-2 text-xs rounded-lg border border-slate-300" />
              <Button type="submit" size="sm" variant="primary">Add Contact</Button>
            </form>
            <div className="divide-y divide-slate-100 text-xs">
              {(data.contacts || []).map((c: any) => <div key={c.id} className="py-2 flex justify-between"><span><strong>{c.name}</strong> · {c.phone}</span><span className="px-2 py-0.5 rounded bg-slate-100">{c.tag}</span></div>)}
            </div>
          </div>
        )}

        {tab === 'workflows' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-slate-900">Automation Workflows</h2>
            <form onSubmit={async (e) => { e.preventDefault(); await automateApi.addWorkflow(wfForm); setWfForm({ name: '', trigger_keyword: '', response_text: '' }); notify('Workflow saved.'); load(); }} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input required placeholder="Workflow name" value={wfForm.name} onChange={(e) => setWfForm({ ...wfForm, name: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              <input required placeholder="Trigger keyword (e.g. price)" value={wfForm.trigger_keyword} onChange={(e) => setWfForm({ ...wfForm, trigger_keyword: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              <textarea required rows={2} placeholder="Auto-reply message..." value={wfForm.response_text} onChange={(e) => setWfForm({ ...wfForm, response_text: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300" />
              <Button type="submit" size="sm" variant="primary" className="w-fit">Save Workflow</Button>
            </form>
            <div className="divide-y divide-slate-100 text-xs">
              {(data.workflows || []).map((w: any) => <div key={w.id} className="py-2.5"><strong>{w.name}</strong> (trigger: <code>{w.trigger_keyword}</code>) → {w.response_text}</div>)}
            </div>
          </div>
        )}

        {tab === 'campaigns' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-slate-900">Template Campaigns (Sandbox)</h2>
            <form onSubmit={async (e) => { e.preventDefault(); try { await automateApi.launchCampaign(cmpForm); setCmpForm({ name: '', template_name: 'approved_offer', audience_tag: 'All Opted-in' }); notify('Campaign queued (sandbox).'); load(); } catch (err: any) { notify(err.message); } }} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
              <input required placeholder="Campaign name" value={cmpForm.name} onChange={(e) => setCmpForm({ ...cmpForm, name: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              <input placeholder="Template name" value={cmpForm.template_name} onChange={(e) => setCmpForm({ ...cmpForm, template_name: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              <input placeholder="Audience tag" value={cmpForm.audience_tag} onChange={(e) => setCmpForm({ ...cmpForm, audience_tag: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              <Button type="submit" size="sm" variant="primary">Launch Campaign</Button>
            </form>
            <div className="divide-y divide-slate-100 text-xs">
              {(data.campaigns || []).map((c: any) => <div key={c.id} className="py-2 flex justify-between"><span><strong>{c.name}</strong> ({c.template_name})</span><span>{c.status}</span></div>)}
            </div>
          </div>
        )}

        {tab === 'billing' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-slate-900">Subscription Upgrade &amp; GST Invoices (Razorpay Sandbox)</h2>
            <p className="text-xs text-slate-500">Live Razorpay keys are not configured yet. Payments below use server-side HMAC verification in sandbox mode.</p>
            {!order ? (
              <Button size="sm" variant="primary" onClick={async () => { const ord = await automateApi.createOrder({ billing_cycle: 'monthly' }); setOrder(ord); }}>Generate Upgrade Order (GST 18%)</Button>
            ) : (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                <p><strong>Invoice:</strong> {order.invoice_number} · <strong>Total:</strong> ₹{order.quote.total_payable.toLocaleString('en-IN')} (incl. ₹{order.quote.gst_amount} GST)</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="primary" onClick={async () => { await automateApi.verifyPayment({ order_id: order.order_id, mock_signature: order.mock_signature, simulate: 'success' }); setOrder(null); notify('Sandbox payment verified! Subscription activated.'); load(); }}>Simulate Payment Success</Button>
                  <Button size="sm" variant="danger" onClick={async () => { await automateApi.verifyPayment({ order_id: order.order_id, simulate: 'failed' }); setOrder(null); notify('Simulated payment failure recorded.'); load(); }}>Simulate Failure</Button>
                </div>
              </div>
            )}
            <div className="divide-y divide-slate-100 text-xs">
              {(data.payments || []).map((p: any) => (
                <div key={p.id} className="py-2 flex justify-between">
                  <span><strong>{p.invoice_number}</strong> · ₹{p.total_amount}</span>
                  <span className={p.status === 'paid' ? 'text-emerald-700 font-bold flex items-center gap-1' : 'text-rose-600 font-bold'}>
                    {p.status === 'paid' && <CheckCircle2 className="w-3.5 h-3.5" />} {p.status} (SANDBOX)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'support' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-slate-900">Help &amp; Support</h2>
            <form onSubmit={async (e) => { e.preventDefault(); await automateApi.createTicket(tkForm); setTkForm({ subject: '', message: '' }); notify('Support ticket submitted.'); load(); }} className="space-y-2">
              <input required placeholder="Subject" value={tkForm.subject} onChange={(e) => setTkForm({ ...tkForm, subject: e.target.value })} className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300" />
              <textarea required rows={2} placeholder="Describe your issue..." value={tkForm.message} onChange={(e) => setTkForm({ ...tkForm, message: e.target.value })} className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300" />
              <Button type="submit" size="sm" variant="primary">Submit Ticket</Button>
            </form>
            <div className="divide-y divide-slate-100 text-xs">
              {(data.tickets || []).map((tk: any) => <div key={tk.id} className="py-2 flex justify-between"><strong>{tk.subject}</strong><span>{tk.status}</span></div>)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
