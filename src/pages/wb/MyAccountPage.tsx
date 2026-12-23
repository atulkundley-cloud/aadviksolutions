import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Globe, Plus, Edit3, Eye, CreditCard, CheckCircle2 } from 'lucide-react';
import { useBgiAuth } from '../../context/BgiAuthContext';
import { wbApi } from '../../lib/wbApi';
import { DEFAULT_WB_PLANS } from '../../lib/wbTemplates';
import { Button } from '../../components/ui/Button';

export const MyAccountPage: React.FC = () => {
  const { user, loading: authLoading } = useBgiAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<any | null>(null);
  const [plans, setPlans] = useState<any[]>(DEFAULT_WB_PLANS);
  const [order, setOrder] = useState<any | null>(null);
  const [toast, setToast] = useState('');

  const load = () => {
    wbApi.getMyAccount().then(setData).catch(() => {});
    wbApi.getCatalog().then((c) => { if (c.plans?.length) setPlans(c.plans); }).catch(() => {});
  };

  useEffect(() => {
    document.title = 'My Account — Aadvik Website Builder';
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
    return <div className="min-h-screen pt-32 text-center text-sm text-slate-500">Loading your account...</div>;
  }

  const activeSub = (data.subscriptions || []).find((s: any) => s.status === 'active');

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">My Account · Website Builder</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">Welcome, {user?.full_name}</h1>
          </div>
          <Button to="/get-your-website/builder" variant="primary" size="sm">
            <Plus className="w-4 h-4" /> Create New Website
          </Button>
        </div>

        {toast && <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">{toast}</div>}

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs font-semibold text-slate-500">My Websites</p>
            <p className="font-display text-3xl font-bold text-slate-950 mt-1">{(data.websites || []).length}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs font-semibold text-slate-500">Published Sites</p>
            <p className="font-display text-3xl font-bold text-emerald-700 mt-1">{(data.websites || []).filter((w: any) => w.status === 'published').length}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs font-semibold text-slate-500">Active Subscription</p>
            <p className="text-lg font-bold text-slate-950 mt-2">{activeSub ? activeSub.plan_name : 'No Active Plan'}</p>
          </div>
        </div>

        {/* My Websites */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-lg text-slate-900">My Websites</h2>
          {(data.websites || []).length === 0 ? (
            <p className="text-sm text-slate-500">You haven&apos;t created a website yet. Click &ldquo;Create New Website&rdquo; to get started.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.websites.map((w: any) => (
                <div key={w.id} className="py-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900 text-sm">{w.business_name}</p>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${w.status === 'published' ? 'bg-emerald-50 text-emerald-700' : w.status === 'suspended' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{w.status}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" /> {w.subdomain ? `${w.subdomain}.aadvik.solutions` : 'Subdomain not assigned'} · Visits: {w.visits_count || 0}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button to={`/get-your-website/builder?id=${encodeURIComponent(w.id)}`} size="sm" variant="outline">
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </Button>
                    {w.status === 'published' && w.subdomain && (
                      <Link to={`/site/${w.subdomain}`} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold">
                        <Eye className="w-3.5 h-3.5" /> View Live
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Subscription & Sandbox Checkout */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-lg text-slate-900 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#FF6B00]" /> Subscription &amp; Publishing Plans (Sandbox Mode)
          </h2>
          {order ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <p><strong>Plan:</strong> {order.plan_name} · <strong>Amount:</strong> ₹{order.amount} · <strong>Receipt:</strong> {order.receipt_number}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="primary" onClick={async () => { await wbApi.verifyPayment({ order_id: order.order_id, mock_signature: order.mock_signature, simulate: 'success' }); setOrder(null); notify('Sandbox payment verified! Subscription active.'); load(); }}>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Simulate Paid
                </Button>
                <Button size="sm" variant="danger" onClick={async () => { await wbApi.verifyPayment({ order_id: order.order_id, simulate: 'failed' }); setOrder(null); notify('Simulated failure recorded.'); load(); }}>
                  Simulate Failed
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {plans.map((p) => (
                <div key={p.id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                  <p className="font-bold text-slate-900">{p.name}</p>
                  <p className="text-xl font-bold text-slate-950">₹{p.price}/yr</p>
                  <p className="text-xs text-slate-500">Up to {p.website_limit} website(s)</p>
                  <Button size="sm" variant="outline" className="w-full" onClick={async () => { const ord = await wbApi.createOrder(p.id); setOrder(ord); }}>Select Plan</Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
