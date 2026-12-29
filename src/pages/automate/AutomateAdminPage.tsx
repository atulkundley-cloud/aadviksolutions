import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { saasAdminApi } from '../../lib/saasApi';
import { Button } from '../../components/ui/Button';

export const AutomateAdminPage: React.FC = () => {
  const [tab, setTab] = useState<'overview' | 'clients' | 'settings' | 'logs' | 'support'>('overview');
  const [kpis, setKpis] = useState<any>({});
  const [clients, setClients] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});
  const [logs, setLogs] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErr('');
    try {
      const ov = await saasAdminApi.overview();
      setKpis(ov.kpis || {});
      if (ov.settings) setSettings(ov.settings);
      const cl = await saasAdminApi.clients();
      setClients(cl.clients || []);
    } catch (e: any) {
      setErr(e?.message || 'Unable to load SaaS admin metrics (ensure migration is applied).');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (tab === 'logs') saasAdminApi.auditLogs().then((r) => setLogs(r.logs || [])).catch(() => {});
    if (tab === 'support') saasAdminApi.supportTickets().then((r) => setTickets(r.tickets || [])).catch(() => {});
  }, [tab]);

  const setStatus = async (tenantId: string, status: string, markPaid = false) => {
    try {
      await saasAdminApi.updateClientStatus({
        tenant_id: tenantId,
        status,
        mark_paid: markPaid,
        amount_inr: markPaid ? Number(settings.default_monthly_price || 2499) : undefined,
      });
      setMsg(`Client updated to ${status}${markPaid ? ' & invoice issued' : ''}.`);
      await loadAll();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C]">
            Super Admin · Multi-Tenant SaaS
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
            WhatsApp Automation SaaS Console
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Privacy-first: private client message contents are never displayed here.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={loadAll}>
          <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {(['overview', 'clients', 'settings', 'logs', 'support'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize border shrink-0 ${
              tab === t ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {msg}
        </div>
      )}
      {err && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {err}
        </div>
      )}

      {tab === 'overview' && !loading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            ['Total Clients', kpis.total_clients || 0],
            ['Active Paid', kpis.active_clients || 0],
            ['In Trial', kpis.trial_clients || 0],
            ['Suspended / Inactive', kpis.inactive_clients || 0],
            ['MRR (₹/month)', `₹${Number(kpis.mrr_inr || 0).toLocaleString('en-IN')}`],
            ['Connected WABAs', kpis.connected_whatsapp || 0],
            ['Messages Processed', kpis.total_messages_processed || 0],
            ['Platform Errors', kpis.error_count || 0],
          ].map(([label, val]) => (
            <div key={String(label)} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="text-xs font-semibold text-slate-500">{label}</div>
              <div className="font-display text-2xl font-extrabold text-slate-950 mt-1">{val}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'clients' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2.5">Business</th>
                <th>Status</th>
                <th>WhatsApp</th>
                <th>Price</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clients.map((c) => (
                <tr key={c.id}>
                  <td className="py-3">
                    <div className="font-bold text-slate-900">{c.business_name}</div>
                    <div className="text-slate-500">{c.email} · {c.phone}</div>
                  </td>
                  <td><span className="uppercase font-bold text-[10px] px-2 py-0.5 rounded-full bg-slate-100">{c.status}</span></td>
                  <td>{c.whatsapp?.connection_status} {c.whatsapp?.display_phone ? `(${c.whatsapp.display_phone})` : ''}</td>
                  <td>₹{Number(c.monthly_price_inr || 2499).toLocaleString('en-IN')}/mo</td>
                  <td className="text-right space-x-1.5 whitespace-nowrap">
                    <button onClick={() => setStatus(c.id, 'active', true)} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold">Mark Paid &amp; Activate</button>
                    <button onClick={() => setStatus(c.id, 'trial')} className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">7d Trial</button>
                    <button onClick={() => setStatus(c.id, 'suspended')} className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">Suspend</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={async (e) => {
          e.preventDefault();
          try {
            await saasAdminApi.saveSettings(settings);
            setMsg('Platform settings saved!');
          } catch (er: any) { setErr(er.message); }
        }} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 max-w-2xl text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Default Monthly Subscription Price (₹)</label>
            <input type="number" value={settings.default_monthly_price ?? 2499} onChange={(e) => setSettings({ ...settings, default_monthly_price: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Trial Days</label>
              <input type="number" value={settings.trial_duration_days ?? 7} onChange={(e) => setSettings({ ...settings, trial_duration_days: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300" />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Grace Period Days</label>
              <input type="number" value={settings.grace_period_days ?? 3} onChange={(e) => setSettings({ ...settings, grace_period_days: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300" />
            </div>
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Manual UPI ID (for subscription checkout)</label>
            <input value={settings.manual_upi_id || ''} onChange={(e) => setSettings({ ...settings, manual_upi_id: e.target.value })} placeholder="yourbusiness@upi" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300" />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Meta Separate Charges Disclosure</label>
            <textarea rows={2} value={settings.meta_charges_note || ''} onChange={(e) => setSettings({ ...settings, meta_charges_note: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300" />
          </div>
          <Button type="submit" variant="primary" size="md">Save Platform Settings</Button>
        </form>
      )}

      {tab === 'logs' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2 text-xs">
          {logs.length === 0 && <p className="text-slate-400">No audit logs recorded yet.</p>}
          {logs.map((l) => (
            <div key={l.id} className="p-3 rounded-xl border border-slate-200 flex justify-between gap-2">
              <div><strong className={l.level === 'error' ? 'text-rose-600' : 'text-slate-900'}>{l.action}</strong></div>
              <span className="text-slate-400">{new Date(l.created_at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'support' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
          {tickets.length === 0 && <p className="text-slate-400">No support tickets open.</p>}
          {tickets.map((t) => (
            <div key={t.id} className="p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between"><strong>{t.subject}</strong><span className="uppercase text-[10px] font-bold">{t.status}</span></div>
              <p className="text-slate-600">{t.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
