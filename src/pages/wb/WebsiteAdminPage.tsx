import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { wbApi } from '../../lib/wbApi';
import { Button } from '../../components/ui/Button';

export const WebsiteAdminPage: React.FC = () => {
  const { isAdmin, loading: authLoading } = useAuth();
  const [data, setData] = useState<any | null>(null);
  const [toast, setToast] = useState('');
  const [loadError, setLoadError] = useState('');

  const load = async () => {
    try {
      setLoadError('');
      const ov = await wbApi.getAdminOverview();
      setData(ov);
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to load Website Builder admin data right now.');
    }
  };

  useEffect(() => {
    document.title = 'Website Builder Admin — Aadvik Solutions';
    if (!authLoading && isAdmin) load();
  }, [isAdmin, authLoading]);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 2500);
  };

  if (loadError) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-sm">
        <p className="text-sm font-bold text-slate-900">Website Builder Admin</p>
        <p className="text-xs text-slate-600">{loadError}</p>
        <Button size="sm" variant="primary" onClick={load}>Retry</Button>
      </div>
    );
  }

  if (authLoading || !data) return <div className="py-20 text-center text-sm text-slate-500">Loading admin console...</div>;

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">Super Admin · Get Your Website</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">Website Builder Platform Console</h1>
        </div>

        {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">{toast}</div>}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            ['Total Websites', data.stats.total_websites],
            ['Published', data.stats.published_websites],
            ['Drafts', data.stats.draft_websites],
            ['Sandbox Revenue', `₹${Number(data.stats.total_revenue).toLocaleString('en-IN')}`],
          ].map(([l, v]) => (
            <div key={l as string} className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500 font-semibold">{l}</p>
              <p className="font-display text-3xl font-bold text-slate-950 mt-1">{v}</p>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 overflow-x-auto">
          <h2 className="font-bold text-slate-900 mb-3">Website Management</h2>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase">
              <tr><th className="p-3">Business</th><th className="p-3">Subdomain</th><th className="p-3">Status</th><th className="p-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data.websites || []).map((w: any) => (
                <tr key={w.id}>
                  <td className="p-3 font-bold">{w.business_name}</td>
                  <td className="p-3 font-mono">{w.subdomain ? `${w.subdomain}.aadvik.solutions` : '—'}</td>
                  <td className="p-3 uppercase font-semibold">{w.status}</td>
                  <td className="p-3 space-x-2">
                    <button onClick={async () => { await wbApi.setWebsiteStatus(w.id, 'suspended'); notify('Suspended.'); load(); }} className="text-rose-600 font-bold hover:underline">Suspend</button>
                    <button onClick={async () => { await wbApi.setWebsiteStatus(w.id, 'published'); notify('Restored.'); load(); }} className="text-emerald-700 font-bold hover:underline">Restore</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <h2 className="font-bold text-slate-900">Configurable Plans</h2>
          {(data.plans || []).map((p: any) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-0 text-xs">
              <span className="font-bold text-slate-900">{p.name}</span>
              <div className="flex items-center gap-2">
                <label>Price ₹</label>
                <input type="number" defaultValue={p.price} onBlur={async (e) => { await wbApi.updatePlan(p.id, { ...p, price: Number(e.target.value) }); notify('Updated plan price.'); }} className="w-24 px-2 py-1 border rounded" />
                <Button size="sm" variant="outline" onClick={load}>Refresh</Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
