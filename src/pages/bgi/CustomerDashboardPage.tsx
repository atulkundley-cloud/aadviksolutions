import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard, Building2, ClipboardList, FileText, Map, Calendar,
  CreditCard, HelpCircle, Bell, LogOut, Download, TrendingUp, CheckCircle2, Plus
} from 'lucide-react';
import { useBgiAuth } from '../../context/BgiAuthContext';
import { bgiApi } from '../../lib/bgiApi';
import { exportBusinessHealthPdf } from '../../lib/pdfReport';
import { Button } from '../../components/ui/Button';

type Tab = 'overview' | 'profile' | 'assessments' | 'roadmap' | 'bookings' | 'payments' | 'support' | 'notifications';

export const CustomerDashboardPage: React.FC = () => {
  const { user, loading: authLoading, logout } = useBgiAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>((params.get('tab') as Tab) || 'overview');
  const [data, setData] = useState<any | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [profileForm, setProfileForm] = useState<any>({});
  const [bookingForm, setBookingForm] = useState({ topic: '', preferred_date: '', preferred_slot: '11:00 AM', mode: 'video', notes: '' });
  const [supportForm, setSupportForm] = useState({ subject: '', category: 'General', message: '' });
  const [toast, setToast] = useState('');

  const load = async () => {
    try {
      const [dash, cat] = await Promise.all([bgiApi.getCustomerDashboard(), bgiApi.getCatalog()]);
      setData(dash);
      setProfileForm(dash.profile || {});
      setCategories(cat.categories || []);
    } catch {}
  };

  useEffect(() => {
    document.title = 'Customer Dashboard — Aadvik Business Growth';
    if (!authLoading && !user) {
      navigate('/business-consulting/login');
      return;
    }
    if (user) load();
  }, [user, authLoading, navigate]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const switchTab = (next: Tab) => {
    setTab(next);
    setParams({ tab: next });
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await bgiApi.saveProfile(profileForm);
    showToast('Business profile saved successfully.');
    load();
  };

  const createBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    await bgiApi.createBooking(bookingForm);
    setBookingForm({ topic: '', preferred_date: '', preferred_slot: '11:00 AM', mode: 'video', notes: '' });
    showToast('Consultation booked (Demo).');
    load();
  };

  const createSupport = async (e: React.FormEvent) => {
    e.preventDefault();
    await bgiApi.createSupport(supportForm);
    setSupportForm({ subject: '', category: 'General', message: '' });
    showToast('Support request submitted.');
    load();
  };

  const cycleTask = async (task: any) => {
    const next = task.status === 'todo' ? 'in_progress' : task.status === 'in_progress' ? 'completed' : 'todo';
    await bgiApi.updateTaskStatus(task.id, next);
    load();
  };

  if (authLoading || !data) {
    return <div className="min-h-screen pt-32 text-center text-sm text-slate-500">Loading your dashboard...</div>;
  }

  const unread = (data.notifications || []).filter((n: any) => !n.is_read).length;
  const delta = data.latest_report && data.previous_report
    ? data.latest_report.overall_score - data.previous_report.overall_score
    : null;

  const navItems: { id: Tab; label: string; icon: any; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'Business Profile', icon: Building2 },
    { id: 'assessments', label: 'Reports & History', icon: FileText },
    { id: 'roadmap', label: 'Growth Roadmap', icon: Map },
    { id: 'bookings', label: 'Consultations', icon: Calendar },
    { id: 'payments', label: 'Plans & Invoices', icon: CreditCard },
    { id: 'support', label: 'Support Requests', icon: HelpCircle },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unread },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">Customer Growth Dashboard</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
              {data.profile?.business_name || user?.full_name}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button to="/business-consulting/assessment" variant="primary" size="sm">
              <Plus className="w-4 h-4" /> New Assessment
            </Button>
            <Button variant="ghost" size="sm" onClick={async () => { await logout(); navigate('/business-consulting'); }}>
              <LogOut className="w-4 h-4" /> Sign Out
            </Button>
          </div>
        </div>

        {toast && (
          <div className="mb-4 px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
            {toast}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-3">
            <div className="bg-white border border-slate-200 rounded-2xl p-2 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => switchTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    tab === item.id ? 'bg-orange-50 text-[#EA580C] font-bold' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.badge ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FF6B00] text-white">{item.badge}</span>
                  ) : null}
                </button>
              ))}
            </div>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-9 space-y-6">
            {tab === 'overview' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white border border-slate-200 rounded-2xl p-5">
                    <p className="text-xs font-semibold text-slate-500">Latest Health Score</p>
                    <p className="font-display text-4xl font-bold text-slate-950 mt-2">
                      {data.latest_report ? data.latest_report.overall_score : '—'}
                      <span className="text-base text-slate-400 font-normal"> / 100</span>
                    </p>
                    {delta !== null && (
                      <p className="text-xs font-bold text-emerald-700 mt-1 flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" /> {delta >= 0 ? `+${delta}` : delta} pts vs previous
                      </p>
                    )}
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-5">
                    <p className="text-xs font-semibold text-slate-500">Roadmap Progress</p>
                    <p className="font-display text-4xl font-bold text-slate-950 mt-2">
                      {(data.tasks || []).filter((t: any) => t.status === 'completed').length}
                      <span className="text-base text-slate-400 font-normal"> / {(data.tasks || []).length}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-1">Tasks completed</p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-5">
                    <p className="text-xs font-semibold text-slate-500">Active Plan</p>
                    <p className="text-xl font-bold text-slate-950 mt-3">
                      {data.purchases?.find((p: any) => p.status === 'active')?.plan_name || 'Free Basic'}
                    </p>
                    <Link to="/business-consulting/checkout" className="text-xs font-semibold text-[#EA580C] hover:underline mt-1 inline-block">
                      Upgrade Plan →
                    </Link>
                  </div>
                </div>

                {data.latest_report ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase font-bold text-[#EA580C]">Latest Report Ready</p>
                      <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                        {data.latest_report.band_label} ({data.latest_report.overall_score}/100)
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">{data.latest_report.disclaimer}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button to={`/business-consulting/reports/${data.latest_report.id}`} variant="primary" size="sm">View Full Report</Button>
                      <Button variant="outline" size="sm" onClick={() => exportBusinessHealthPdf(data.latest_report)}>
                        <Download className="w-4 h-4" /> PDF
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
                    <ClipboardList className="w-8 h-8 text-[#FF6B00] mx-auto mb-2" />
                    <h2 className="font-bold text-lg text-slate-900">Complete your first Business Health Check</h2>
                    <p className="text-sm text-slate-500 mt-1">Get your score, gap analysis, and 30/60/90-day improvement roadmap.</p>
                    <Button to="/business-consulting/assessment" variant="primary" className="mt-4">Start Assessment</Button>
                  </div>
                )}
              </>
            )}

            {tab === 'profile' && (
              <form onSubmit={saveProfile} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-slate-900">Business Profile</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  {[
                    ['business_name', 'Business Name'],
                    ['owner_name', 'Owner Name'],
                    ['email', 'Email'],
                    ['mobile', 'Mobile Number'],
                    ['location', 'Business Location'],
                    ['business_age', 'Business Age (e.g. 3-5 years)'],
                    ['employee_count', 'Employee Count'],
                    ['turnover_range', 'Annual Turnover Range'],
                    ['branch_count', 'Number of Branches', 'number'],
                    ['website', 'Website URL'],
                  ].map(([key, label, type]) => (
                    <div key={key}>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">{label}</label>
                      <input
                        type={type || 'text'}
                        value={profileForm[key] ?? ''}
                        onChange={(e) => setProfileForm({ ...profileForm, [key]: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Industry Category</label>
                    <select
                      value={profileForm.category_id || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, category_id: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:border-[#FF6B00] focus:outline-none"
                    >
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Existing Software</label>
                    <input
                      value={profileForm.existing_software || ''}
                      onChange={(e) => setProfileForm({ ...profileForm, existing_software: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                      placeholder="e.g. Tally, Excel, POS"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Primary Business Objectives</label>
                  <textarea
                    rows={3}
                    value={profileForm.primary_objectives || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, primary_objectives: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="primary">Save Business Profile</Button>
              </form>
            )}

            {tab === 'assessments' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-bold text-slate-900">Assessment History &amp; Reports</h2>
                  <Button to="/business-consulting/assessment" size="sm" variant="primary">Start Reassessment</Button>
                </div>
                <div className="divide-y divide-slate-100">
                  {(data.reports || []).map((r: any) => (
                    <div key={r.id} className="py-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{r.category_name} — {r.overall_score}/100 ({r.band_label})</p>
                        <p className="text-xs text-slate-500">Completed {new Date(r.completed_at || r.created_at).toLocaleDateString('en-IN')}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button to={`/business-consulting/reports/${r.id}`} size="sm" variant="outline">View Report</Button>
                        <Button size="sm" variant="ghost" onClick={() => exportBusinessHealthPdf(r)}>
                          <Download className="w-4 h-4" /> PDF
                        </Button>
                      </div>
                    </div>
                  ))}
                  {(data.submissions || []).filter((s: any) => s.status === 'in_progress').map((s: any) => (
                    <div key={s.id} className="py-4 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-amber-800 text-sm">In-Progress Draft Assessment</p>
                        <p className="text-xs text-slate-500">Started {new Date(s.started_at).toLocaleDateString('en-IN')}</p>
                      </div>
                      <Button to={`/business-consulting/assessment?submission=${s.id}`} size="sm" variant="outline">Resume</Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'roadmap' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">30 / 60 / 90-Day Business Growth Roadmap</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Click any task status pill to cycle: To Do → In Progress → Completed.</p>
                </div>
                {['30_days', '60_days', '90_days'].map((phase) => {
                  const list = (data.tasks || []).filter((t: any) => t.phase === phase);
                  return (
                    <div key={phase} className="space-y-2.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                        {phase === '30_days' ? 'First 30 Days — Stabilize' : phase === '60_days' ? '60 Days — Digitize' : '90 Days — Scale'}
                      </h3>
                      {list.length === 0 && <p className="text-xs text-slate-400">No tasks assigned in this phase yet.</p>}
                      {list.map((t: any) => (
                        <div key={t.id} className="border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 bg-[#FAFAFA]">
                          <div className="max-w-xl">
                            <p className={`font-bold text-sm ${t.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-900'}`}>{t.title}</p>
                            <p className="text-xs text-slate-600 mt-0.5">{t.description}</p>
                          </div>
                          <button
                            onClick={() => cycleTask(t)}
                            className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                              t.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : t.status === 'in_progress'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-white text-slate-700 border-slate-300'
                            }`}
                          >
                            {t.status === 'completed' ? 'Completed' : t.status === 'in_progress' ? 'In Progress' : 'To Do'}
                          </button>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'bookings' && (
              <div className="space-y-6">
                <form onSubmit={createBooking} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <h2 className="text-lg font-bold text-slate-900">Book a Consultation</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <input required placeholder="Consultation Topic" value={bookingForm.topic} onChange={(e) => setBookingForm({ ...bookingForm, topic: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none" />
                    <input required type="date" value={bookingForm.preferred_date} onChange={(e) => setBookingForm({ ...bookingForm, preferred_date: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none" />
                    <select value={bookingForm.preferred_slot} onChange={(e) => setBookingForm({ ...bookingForm, preferred_slot: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                      {['10:00 AM', '11:00 AM', '02:00 PM', '04:00 PM', '05:30 PM'].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <select value={bookingForm.mode} onChange={(e) => setBookingForm({ ...bookingForm, mode: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                      <option value="video">Video Call</option>
                      <option value="phone">Phone Call</option>
                      <option value="in_person">In-Person (Raipur HQ)</option>
                    </select>
                  </div>
                  <textarea rows={2} placeholder="Notes / agenda..." value={bookingForm.notes} onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none" />
                  <Button type="submit" variant="primary" size="sm">Schedule Consultation</Button>
                </form>

                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <h3 className="font-bold text-slate-900 mb-3">Your Bookings</h3>
                  <div className="divide-y divide-slate-100 text-sm">
                    {(data.bookings || []).map((b: any) => (
                      <div key={b.id} className="py-3 flex flex-wrap justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-900">{b.topic}</p>
                          <p className="text-xs text-slate-500">{b.preferred_date} · {b.preferred_slot} · {b.mode} · Advisor: {b.consultant_name || 'Assigned Advisor'}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold h-fit">{b.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'payments' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-bold text-slate-900">Payment History &amp; Invoices (Test Mode)</h2>
                  <Button to="/business-consulting/checkout" size="sm" variant="primary">Buy / Upgrade Plan</Button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase">
                      <tr>
                        <th className="p-3">Invoice</th>
                        <th className="p-3">Order ID</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Mode</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(data.transactions || []).map((t: any) => (
                        <tr key={t.id}>
                          <td className="p-3 font-semibold text-slate-900">{t.invoice_number}</td>
                          <td className="p-3 text-slate-600">{t.order_id}</td>
                          <td className="p-3 font-bold">₹{Number(t.amount).toLocaleString('en-IN')}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded font-bold ${
                              t.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                            }`}>{t.status}</span>
                          </td>
                          <td className="p-3 text-amber-700 font-semibold">DEV/TEST</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'support' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-slate-900">Support Requests</h2>
                <form onSubmit={createSupport} className="space-y-3">
                  <input required placeholder="Subject" value={supportForm.subject} onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
                  <textarea required rows={3} placeholder="Describe how we can help..." value={supportForm.message} onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
                  <Button type="submit" variant="primary" size="sm">Submit Request</Button>
                </form>
                <div className="divide-y divide-slate-100 text-xs">
                  {(data.support || []).map((s: any) => (
                    <div key={s.id} className="py-3 flex justify-between">
                      <div><p className="font-bold text-slate-900">{s.subject}</p><p className="text-slate-600">{s.message}</p></div>
                      <span className="px-2 py-0.5 rounded bg-slate-100 font-semibold h-fit">{s.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'notifications' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-bold text-slate-900">Notifications</h2>
                  <Button size="sm" variant="ghost" onClick={async () => { await bgiApi.markAllNotificationsRead(); load(); }}>Mark all read</Button>
                </div>
                {(data.notifications || []).map((n: any) => (
                  <div key={n.id} className={`p-4 rounded-xl border text-xs ${n.is_read ? 'bg-white border-slate-200' : 'bg-orange-50/40 border-orange-200'}`}>
                    <p className="font-bold text-slate-900 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-[#FF6B00]" /> {n.title}</p>
                    <p className="text-slate-600 mt-1">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
