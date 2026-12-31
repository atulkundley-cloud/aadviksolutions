import React, { useEffect, useState } from 'react';
import { ShieldCheck, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { aadvikAiApi } from '../../lib/aadvikAiApi';
import { Button } from '../../components/ui/Button';

export const AadvikAiAdminPage: React.FC = () => {
  const { isAdmin, loading: authLoading } = useAuth();
  const [data, setData] = useState<any | null>(null);
  const [form, setForm] = useState<any>({});
  const [kbForm, setKbForm] = useState({ category: 'Services', title: '', content: '', keywords: '' });
  const [toast, setToast] = useState('');
  const [loadError, setLoadError] = useState('');

  const load = async () => {
    try {
      setLoadError('');
      const ov = await aadvikAiApi.getAdminOverview();
      setData(ov);
      setForm(ov.settings || {});
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to load Aadvik AI Admin data right now.');
    }
  };

  useEffect(() => {
    document.title = 'Aadvik AI Admin — Aadvik Solutions';
    if (!authLoading && isAdmin) load();
  }, [isAdmin, authLoading]);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 2500);
  };

  if (loadError) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-sm">
        <p className="text-sm font-bold text-slate-900">Aadvik AI Admin</p>
        <p className="text-xs text-slate-600">{loadError}</p>
        <Button size="sm" variant="primary" onClick={load}>Retry</Button>
      </div>
    );
  }

  if (authLoading || !data) return <div className="py-20 text-center text-sm text-slate-500">Loading Aadvik AI Admin...</div>;

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">Super Admin · Aadvik AI</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">AI Assistant Management</h1>
          </div>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${data.stats.gemini_configured ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
            <ShieldCheck className="w-3.5 h-3.5" />
            {data.stats.gemini_configured ? 'Gemini API Connected' : 'GEMINI_API_KEY Not Configured (KB Mode)'}
          </span>
        </div>

        {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">{toast}</div>}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            ['Total Conversations', data.stats.total_conversations],
            ['Total Messages', data.stats.total_messages],
            ['Human Escalations', data.stats.human_escalations],
          ].map(([l, v]) => (
            <div key={l as string} className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">{l}</p>
              <p className="font-display text-3xl font-bold text-slate-950 mt-1">{v}</p>
            </div>
          ))}
        </div>

        {/* Settings */}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await aadvikAiApi.saveAdminSettings(form);
            notify('AI settings saved.');
            load();
          }}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs"
        >
          <h2 className="text-base font-bold text-slate-900">Assistant &amp; Model Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={Boolean(form.enabled)} onChange={(e) => setForm({ ...form, enabled: e.target.checked ? 1 : 0 })} />
              Enable Floating Widget
            </label>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Gemini Model</label>
              <select value={form.model_name || 'gemini-3.8-flash'} onChange={(e) => setForm({ ...form, model_name: e.target.value })} className="w-full px-3 py-2 border rounded-lg bg-white">
                <option value="gemini-3.8-flash">gemini-3.8-flash</option>
                <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                <option value="gemini-2.5-pro">gemini-2.5-pro</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Rate Limit (msgs / min)</label>
              <input type="number" value={form.rate_limit_per_min || 20} onChange={(e) => setForm({ ...form, rate_limit_per_min: Number(e.target.value) })} className="w-full px-3 py-2 border rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">System Instructions</label>
            <textarea rows={3} value={form.system_instructions || ''} onChange={(e) => setForm({ ...form, system_instructions: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <Button type="submit" size="sm" variant="primary">Save Settings</Button>
        </form>

        {/* Knowledge Base */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Editable Knowledge Base ({data.kb.length})</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await aadvikAiApi.addKnowledgeEntry(kbForm);
              setKbForm({ category: 'Services', title: '', content: '', keywords: '' });
              notify('Knowledge entry added.');
              load();
            }}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
          >
            <input placeholder="Category" value={kbForm.category} onChange={(e) => setKbForm({ ...kbForm, category: e.target.value })} className="px-3 py-2 border rounded-lg" />
            <input required placeholder="Title" value={kbForm.title} onChange={(e) => setKbForm({ ...kbForm, title: e.target.value })} className="px-3 py-2 border rounded-lg" />
            <input placeholder="Keywords" value={kbForm.keywords} onChange={(e) => setKbForm({ ...kbForm, keywords: e.target.value })} className="px-3 py-2 border rounded-lg" />
            <Button type="submit" size="sm" variant="primary"><Plus className="w-3.5 h-3.5" /> Add</Button>
            <textarea required rows={2} placeholder="Verified knowledge content..." value={kbForm.content} onChange={(e) => setKbForm({ ...kbForm, content: e.target.value })} className="sm:col-span-4 px-3 py-2 border rounded-lg" />
          </form>
          <div className="divide-y divide-slate-100 text-xs">
            {data.kb.map((k: any) => (
              <div key={k.id} className="py-2.5"><strong>[{k.category}] {k.title}:</strong> {k.content}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
