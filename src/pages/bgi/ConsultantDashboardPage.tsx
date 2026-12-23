import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Calendar, FileText, LogOut, MessageSquarePlus } from 'lucide-react';
import { useBgiAuth } from '../../context/BgiAuthContext';
import { bgiApi } from '../../lib/bgiApi';
import { Button } from '../../components/ui/Button';

export const ConsultantDashboardPage: React.FC = () => {
  const { user, loading: authLoading, logout } = useBgiAuth();
  const navigate = useNavigate();
  const [overview, setOverview] = useState<any>({ customers: [], bookings: [] });
  const [selected, setSelected] = useState<any | null>(null);
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    document.title = 'Consultant Portal — Aadvik Business Growth';
    if (!authLoading && (!user || (user.role !== 'consultant' && user.role !== 'admin'))) {
      navigate('/business-consulting/login');
      return;
    }
    if (user) {
      bgiApi.getConsultantOverview().then((d) => {
        setOverview(d);
        if (d.customers?.[0]) selectCustomer(d.customers[0].id);
      }).catch(() => {});
    }
  }, [user, authLoading, navigate]);

  const selectCustomer = async (id: string) => {
    const data = await bgiApi.getConsultantCustomer(id);
    setSelected(data);
  };

  const submitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected?.customer?.id || !noteText.trim()) return;
    await bgiApi.addClientNote(selected.customer.id, noteText);
    setNoteText('');
    selectCustomer(selected.customer.id);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">Consultant Workspace</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">{user?.full_name}</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={async () => { await logout(); navigate('/business-consulting'); }}>
            <LogOut className="w-4 h-4" /> Sign Out
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Assigned Customers */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                <Users className="w-4 h-4 text-[#FF6B00]" /> Assigned Customers ({overview.customers.length})
              </h2>
              <div className="space-y-2">
                {overview.customers.map((c: any) => (
                  <button
                    key={c.id}
                    onClick={() => selectCustomer(c.id)}
                    className={`w-full text-left p-3 rounded-xl border text-xs transition-colors ${
                      selected?.customer?.id === c.id ? 'border-[#FF6B00] bg-orange-50/50' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="font-bold text-slate-900">{c.business_name || c.full_name}</p>
                    <p className="text-slate-500 mt-0.5">{c.industry_name || 'Unassigned'} · Score: {c.latest_score ?? '—'}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-[#FF6B00]" /> Upcoming Consultations
              </h2>
              <div className="space-y-2 text-xs">
                {overview.bookings.map((b: any) => (
                  <div key={b.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="font-bold text-slate-900">{b.topic}</p>
                    <p className="text-slate-500">{b.business_name || b.customer_name} · {b.preferred_date} {b.preferred_slot}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Customer Detail */}
          <div className="lg:col-span-8 space-y-6">
            {selected ? (
              <>
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <h2 className="text-xl font-bold text-slate-950">{selected.profile?.business_name || selected.customer.full_name}</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {selected.profile?.industry_name} · {selected.profile?.location} · {selected.customer.email} · {selected.customer.phone}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {selected.reports.map((r: any) => (
                      <Button key={r.id} to={`/business-consulting/reports/${r.id}`} size="sm" variant="outline">
                        <FileText className="w-3.5 h-3.5" /> Score {r.overall_score}/100 ({new Date(r.created_at).toLocaleDateString('en-IN')})
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <MessageSquarePlus className="w-4 h-4 text-[#FF6B00]" /> Consultation Notes &amp; Recommendations
                  </h3>
                  <form onSubmit={submitNote} className="space-y-2.5">
                    <textarea
                      required
                      rows={3}
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Record follow-up notes, action recommendations, or implementation blockers..."
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                    />
                    <Button type="submit" size="sm" variant="primary">Add Note</Button>
                  </form>
                  <div className="space-y-2.5 pt-2">
                    {selected.notes.map((n: any) => (
                      <div key={n.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                        <p className="text-slate-800">{n.note_text}</p>
                        <p className="text-slate-400 mt-1.5">{n.author_name} · {new Date(n.created_at).toLocaleString('en-IN')}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
                Select an assigned customer to view profile, reports, and notes.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
