import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3, Layers, HelpCircle, Package, CreditCard, Users, ShieldCheck, LogOut, Plus
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { bgiApi } from '../../lib/bgiApi';
import { Button } from '../../components/ui/Button';

type AdminTab = 'analytics' | 'categories' | 'questions' | 'plans' | 'payments' | 'assignments' | 'coupons' | 'audit';

export const BgiAdminPage: React.FC = () => {
  const { isAdmin, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [data, setData] = useState<any | null>(null);
  const [toast, setToast] = useState('');
  const [loadError, setLoadError] = useState('');

  const [newCat, setNewCat] = useState({ name: '', description: '' });
  const [newQ, setNewQ] = useState({ section_id: 'sec-ops', category_id: '', question_text: '', question_type: 'yes_no' });
  const [newCoupon, setNewCoupon] = useState({ code: '', discount_type: 'percent', discount_value: 15 });
  const [assign, setAssign] = useState({ consultant_id: '', customer_id: '' });

  const load = async () => {
    try {
      setLoadError('');
      const ov = await bgiApi.getAdminOverview();
      setData(ov);
      if (ov.consultants?.[0] && !assign.consultant_id) {
        setAssign((a) => ({ ...a, consultant_id: ov.consultants[0].id }));
      }
      if (ov.customers?.[0] && !assign.customer_id) {
        setAssign((a) => ({ ...a, customer_id: ov.customers[0].id }));
      }
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to load Business Consulting admin data right now.');
    }
  };

  useEffect(() => {
    document.title = 'BGI Admin Panel — Aadvik Solutions';
    if (!authLoading && isAdmin) load();
  }, [isAdmin, authLoading]);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 2500);
  };

  if (loadError) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-sm">
        <p className="text-sm font-bold text-slate-900">Business Consulting Admin</p>
        <p className="text-xs text-slate-600">{loadError}</p>
        <Button size="sm" variant="primary" onClick={load}>Retry</Button>
      </div>
    );
  }

  if (authLoading || !data) {
    return <div className="py-20 text-center text-sm text-slate-500">Loading admin panel...</div>;
  }

  const tabs: { id: AdminTab; label: string; icon: any }[] = [
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'categories', label: 'Industries & Weights', icon: Layers },
    { id: 'questions', label: 'Questions', icon: HelpCircle },
    { id: 'plans', label: 'Plans & Pricing', icon: Package },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'assignments', label: 'Assignments', icon: Users },
    { id: 'coupons', label: 'Coupons', icon: Plus },
    { id: 'audit', label: 'Audit Logs', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">Administration Console</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">Business Growth Intelligence Admin</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={async () => { await logout(); navigate('/business-consulting'); }}>
            <LogOut className="w-4 h-4" /> Sign Out
          </Button>
        </div>

        {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">{toast}</div>}

        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                tab === t.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          ))}
        </div>

        {tab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                ['Customers', data.stats.total_customers],
                ['Completed Assessments', data.stats.completed_assessments],
                ['Avg Health Score', `${data.stats.avg_health_score}/100`],
                ['Test Revenue', `₹${Number(data.stats.total_revenue).toLocaleString('en-IN')}`],
              ].map(([label, val]) => (
                <div key={label as string} className="bg-white border border-slate-200 rounded-2xl p-5">
                  <p className="text-xs font-semibold text-slate-500">{label}</p>
                  <p className="font-display text-3xl font-bold text-slate-950 mt-1">{val}</p>
                </div>
              ))}
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="font-bold text-slate-900 mb-4">Industry Distribution</h2>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.industryDistribution.slice(0, 8)}>
                    <XAxis dataKey="industry" tick={{ fontSize: 10 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#FF6B00" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {tab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-bold text-slate-900">Business Categories ({data.categories.length})</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await bgiApi.createCategory(newCat);
                  setNewCat({ name: '', description: '' });
                  notify('Category added.');
                  load();
                }}
                className="flex gap-2"
              >
                <input required placeholder="New Category Name" value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300" />
                <Button type="submit" size="sm" variant="primary">Add</Button>
              </form>
              <div className="divide-y divide-slate-100 text-xs">
                {data.categories.map((c: any) => <div key={c.id} className="py-2 font-semibold text-slate-800">{c.name}</div>)}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h2 className="font-bold text-slate-900">Scoring Dimension Weights</h2>
              {data.sections.map((s: any) => (
                <div key={s.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-700">{s.title}</span>
                  <input
                    type="number"
                    defaultValue={s.weight}
                    onBlur={async (e) => {
                      await bgiApi.updateSection(s.id, { title: s.title, weight: Number(e.target.value) });
                      notify(`Updated ${s.title} weight.`);
                    }}
                    className="w-16 px-2 py-1 rounded border border-slate-300 text-right font-bold"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'questions' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <h2 className="font-bold text-slate-900">Add Assessment Question</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await bgiApi.createQuestion(newQ);
                setNewQ({ ...newQ, question_text: '' });
                notify('Question created.');
                load();
              }}
              className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm"
            >
              <select value={newQ.section_id} onChange={(e) => setNewQ({ ...newQ, section_id: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                {data.sections.map((s: any) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
              <select value={newQ.category_id} onChange={(e) => setNewQ({ ...newQ, category_id: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                <option value="">All Industries (Core)</option>
                {data.categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select value={newQ.question_type} onChange={(e) => setNewQ({ ...newQ, question_type: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                <option value="yes_no">Yes / No</option>
                <option value="rating_scale">Rating (1–5)</option>
                <option value="numeric">Numeric</option>
              </select>
              <Button type="submit" variant="primary" size="sm">Save Question</Button>
              <input required placeholder="Question text..." value={newQ.question_text} onChange={(e) => setNewQ({ ...newQ, question_text: e.target.value })} className="sm:col-span-4 px-3 py-2 rounded-lg border border-slate-300" />
            </form>
            <div className="divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
              {data.questions.map((q: any) => (
                <div key={q.id} className="py-2.5 flex justify-between gap-4">
                  <span className="font-medium text-slate-900">{q.question_text}</span>
                  <span className="text-slate-500 shrink-0">{q.section_title} · {q.category_name || 'Core'}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'plans' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.plans.map((p: any) => (
              <div key={p.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
                <p className="text-base font-bold text-slate-900">{p.name}</p>
                <div className="flex gap-2 items-center">
                  <label className="text-slate-500">Price (₹):</label>
                  <input
                    type="number"
                    defaultValue={p.price}
                    onBlur={async (e) => {
                      await bgiApi.updatePlan(p.id, { ...p, price: Number(e.target.value) });
                      notify(`Updated ${p.name} price.`);
                      load();
                    }}
                    className="w-28 px-2.5 py-1.5 rounded border border-slate-300 font-bold"
                  />
                  <label className="text-slate-500 ml-2">Validity (days):</label>
                  <input
                    type="number"
                    defaultValue={p.validity_days}
                    onBlur={async (e) => {
                      await bgiApi.updatePlan(p.id, { ...p, validity_days: Number(e.target.value) });
                      notify(`Updated ${p.name} validity.`);
                    }}
                    className="w-20 px-2.5 py-1.5 rounded border border-slate-300"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'payments' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr><th className="p-3">Customer</th><th className="p-3">Plan</th><th className="p-3">Amount</th><th className="p-3">Status</th><th className="p-3">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.payments.map((p: any) => (
                  <tr key={p.id}>
                    <td className="p-3 font-semibold">{p.customer_name}</td>
                    <td className="p-3">{p.plan_name}</td>
                    <td className="p-3 font-bold">₹{p.amount}</td>
                    <td className="p-3">{p.status} (TEST)</td>
                    <td className="p-3">
                      {p.status === 'paid' && (
                        <button onClick={async () => { await bgiApi.updatePaymentStatus(p.id, 'refunded'); notify('Marked refunded.'); load(); }} className="text-rose-600 font-bold hover:underline">
                          Mark Refunded
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'assignments' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-slate-900">Assign Consultant to Customer</h2>
            <div className="flex flex-wrap gap-3 text-sm">
              <select value={assign.consultant_id} onChange={(e) => setAssign({ ...assign, consultant_id: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                {data.consultants.map((c: any) => <option key={c.id} value={c.id}>{c.full_name}</option>)}
              </select>
              <select value={assign.customer_id} onChange={(e) => setAssign({ ...assign, customer_id: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                {data.customers.map((c: any) => <option key={c.id} value={c.id}>{c.business_name || c.full_name}</option>)}
              </select>
              <Button size="sm" variant="primary" onClick={async () => { await bgiApi.assignConsultant(assign.consultant_id, assign.customer_id); notify('Assigned!'); load(); }}>Assign</Button>
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              {data.assignments.map((a: any) => (
                <div key={a.id} className="py-2">{a.consultant_name} → <strong>{a.customer_name}</strong></div>
              ))}
            </div>
          </div>
        )}

        {tab === 'coupons' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <form onSubmit={async (e) => { e.preventDefault(); await bgiApi.createCoupon(newCoupon); setNewCoupon({ code: '', discount_type: 'percent', discount_value: 15 }); notify('Coupon created.'); load(); }} className="flex flex-wrap gap-2 text-sm">
              <input required placeholder="CODE" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} className="px-3 py-2 rounded-lg border border-slate-300" />
              <select value={newCoupon.discount_type} onChange={(e) => setNewCoupon({ ...newCoupon, discount_type: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                <option value="percent">% Off</option>
                <option value="fixed">₹ Flat Off</option>
              </select>
              <input type="number" value={newCoupon.discount_value} onChange={(e) => setNewCoupon({ ...newCoupon, discount_value: Number(e.target.value) })} className="w-24 px-3 py-2 rounded-lg border border-slate-300" />
              <Button type="submit" size="sm" variant="primary">Create Coupon</Button>
            </form>
            <div className="divide-y divide-slate-100 text-xs">
              {data.coupons.map((c: any) => (
                <div key={c.id} className="py-2 flex justify-between">
                  <span className="font-bold">{c.code}</span>
                  <span>{c.discount_type === 'percent' ? `${c.discount_value}%` : `₹${c.discount_value}`} · Used {c.used_count}/{c.max_uses}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'audit' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2 text-xs">
            <h2 className="font-bold text-slate-900 mb-3">Administrative Audit Logs</h2>
            {data.auditLogs.length === 0 && <p className="text-slate-400">No sensitive admin actions recorded yet.</p>}
            {data.auditLogs.map((l: any) => (
              <div key={l.id} className="py-2 border-b border-slate-100 flex justify-between">
                <span><strong>{l.action}</strong> on {l.entity_type} by {l.actor_email}</span>
                <span className="text-slate-400">{new Date(l.created_at).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
