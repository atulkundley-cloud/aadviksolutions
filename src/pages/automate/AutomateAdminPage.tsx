import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Users, Package, Settings, ShieldCheck } from 'lucide-react';
import { useBgiAuth } from '../../context/BgiAuthContext';
import { automateApi } from '../../lib/automateApi';
import { Button } from '../../components/ui/Button';

export const AutomateAdminPage: React.FC = () => {
  const { user, loading: authLoading } = useBgiAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<any | null>(null);
  const [tab, setTab] = useState<'overview' | 'clients' | 'pricing' | 'trial'>('overview');
  const [trialForm, setTrialForm] = useState<any>({});
  const [toast, setToast] = useState('');

  const load = async () => {
    const ov = await automateApi.getAdminOverview();
    setData(ov);
    setTrialForm(ov.trial_config || {});
  };

  useEffect(() => {
    document.title = 'Super Admin — Aadvik Automate';
    if (!authLoading && (!user || user.role !== 'admin')) {
      navigate('/business-consulting/login');
      return;
    }
    if (user?.role === 'admin') load();
  }, [user, authLoading, navigate]);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 2400);
  };

  if (authLoading || !data) {
    return <div className="min-h-screen pt-32 text-center text-sm text-slate-500">Loading Super Admin console...</div>;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">Aadvik Automate · Super Admin</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">SaaS Platform Control Panel</h1>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Admin Authenticated
          </span>
        </div>

        {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">{toast}</div>}

        <div className="flex flex-wrap gap-2">
          {[
            ['overview', 'Overview', BarChart3],
            ['clients', 'Clients', Users],
            ['pricing', 'Plans & Pricing', Package],
            ['trial', 'Trial Rules', Settings],
          ].map(([id, label, Icon]: any) => (
            <button key={id} onClick={() => setTab(id)} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border ${tab === id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'}`}>
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              ['Total Clients', data.stats.total_clients],
              ['Active Paying', data.stats.active_clients],
              ['Trial Clients', data.stats.trial_clients],
              ['Expired Trials', data.stats.expired_trials],
              ['Sandbox Revenue', `₹${Number(data.stats.total_revenue).toLocaleString('en-IN')}`],
              ['Metered Messages', data.stats.total_messages],
              ['Est. AI Cost', `$${data.stats.ai_cost_usd}`],
              ['Support Tickets', data.tickets.length],
            ].map(([label, val]) => (
              <div key={label as string} className="bg-white border border-slate-200 rounded-2xl p-5">
                <p className="text-xs font-semibold text-slate-500">{label}</p>
                <p className="font-display text-2xl font-bold text-slate-950 mt-1">{val}</p>
              </div>
            ))}
          </div>
        )}

        {tab === 'clients' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr><th className="p-3">Business</th><th className="p-3">Status</th><th className="p-3">Msgs Used</th><th className="p-3">WhatsApp</th><th className="p-3">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.tenants.map((t: any) => (
                  <tr key={t.id}>
                    <td className="p-3 font-bold text-slate-900">{t.business_name}<span className="block font-normal text-slate-500">{t.owner_email}</span></td>
                    <td className="p-3 font-semibold uppercase">{t.status}</td>
                    <td className="p-3">{t.trial_messages_used}</td>
                    <td className="p-3">{t.connection_status}</td>
                    <td className="p-3 space-x-2">
                      <button onClick={async () => { await automateApi.updateTenantStatus(t.id, 'active'); notify('Activated.'); load(); }} className="text-emerald-700 font-bold hover:underline">Activate</button>
                      <button onClick={async () => { await automateApi.updateTenantStatus(t.id, 'suspended'); notify('Suspended.'); load(); }} className="text-rose-600 font-bold hover:underline">Suspend</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'pricing' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h2 className="font-bold text-slate-900">Configurable Service Pricing (Live)</h2>
            <div className="divide-y divide-slate-100 text-xs">
              {data.services.map((s: any) => (
                <div key={s.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-bold text-slate-900">{s.name}</span>
                  <div className="flex items-center gap-2">
                    <label>Setup ₹</label>
                    <input type="number" defaultValue={s.setup_price} onBlur={async (e) => { await automateApi.updateServicePricing(s.id, { ...s, setup_price: Number(e.target.value) }); notify('Updated pricing.'); }} className="w-20 px-2 py-1 border rounded" />
                    <label>Mo ₹</label>
                    <input type="number" defaultValue={s.monthly_price} onBlur={async (e) => { await automateApi.updateServicePricing(s.id, { ...s, monthly_price: Number(e.target.value) }); notify('Updated pricing.'); }} className="w-20 px-2 py-1 border rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'trial' && (
          <form onSubmit={async (e) => { e.preventDefault(); await automateApi.updateTrialConfig(trialForm); notify('Trial configuration saved.'); load(); }} className="bg-white border border-slate-200 rounded-2xl p-6 max-w-lg space-y-4 text-xs">
            <h2 className="font-bold text-base text-slate-900">Free Trial Limits &amp; Warnings</h2>
            {[
              ['duration_days', 'Trial Duration (Days)'],
              ['max_messages', 'Maximum Eligible Messages'],
              ['warning_threshold_1', 'Warning Alert Threshold 1'],
              ['warning_threshold_2', 'Warning Alert Threshold 2'],
            ].map(([k, label]) => (
              <div key={k}>
                <label className="block font-semibold text-slate-600 mb-1">{label}</label>
                <input type="number" value={trialForm[k] ?? ''} onChange={(e) => setTrialForm({ ...trialForm, [k]: Number(e.target.value) })} className="w-full px-3 py-2 border rounded-lg" />
              </div>
            ))}
            <Button type="submit" size="sm" variant="primary">Save Trial Policy</Button>
          </form>
        )}
      </div>
    </div>
  );
};
