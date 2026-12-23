import React, { useState, useEffect } from 'react';
import { Mail, Phone, MessageSquare, Trash2, CheckCircle2, Clock, Eye, AlertCircle, ArrowUpRight } from 'lucide-react';
import { getContactEnquiries, updateEnquiryStatus, deleteEnquiryRecord } from '../../lib/supabase';
import { ContactEnquiry } from '../../types/database';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';

export const AdminEnquiries: React.FC = () => {
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [selectedEnquiry, setSelectedEnquiry] = useState<ContactEnquiry | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [enquiryToDelete, setEnquiryToDelete] = useState<ContactEnquiry | null>(null);
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    document.title = 'Inquiries Inbox — Aadvik Admin';
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getContactEnquiries();
      setEnquiries(data);
    } catch (e) {
      console.warn('Failed to fetch enquiries:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: ContactEnquiry['status']) => {
    await updateEnquiryStatus(id, newStatus);
    setEnquiries(prev => prev.map(e => e.id === id ? { ...e, status: newStatus } : e));
    if (selectedEnquiry && selectedEnquiry.id === id) {
      setSelectedEnquiry({ ...selectedEnquiry, status: newStatus });
    }
    setActionSuccess('Status updated.');
    setTimeout(() => setActionSuccess(''), 3000);
  };

  const handleDelete = async () => {
    if (!enquiryToDelete) return;
    await deleteEnquiryRecord(enquiryToDelete.id);
    setEnquiries(prev => prev.filter(e => e.id !== enquiryToDelete.id));
    if (selectedEnquiry && selectedEnquiry.id === enquiryToDelete.id) {
      setSelectedEnquiry(null);
    }
    setDeleteModalOpen(false);
    setEnquiryToDelete(null);
    setActionSuccess('Inquiry deleted.');
    setTimeout(() => setActionSuccess(''), 3000);
  };

  const filtered = filter === 'all'
    ? enquiries
    : enquiries.filter(e => e.status === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
            Inquiries Inbox
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review and respond to client briefs submitted through website forms.
          </p>
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white/[0.03] p-1 rounded-xl border border-white/10 text-xs">
          {['all', 'new', 'contacted', 'in_progress', 'closed'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors uppercase text-[10px] ${
                filter === st
                  ? 'bg-[#FF6B00] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Enquiries Table */}
      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading inquiries...</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            No inquiries match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-slate-500 border-b border-white/10 bg-white/[0.02]">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Client Name & Email</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Message Snippet</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((enq) => (
                  <tr key={enq.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 px-4 font-mono text-slate-400 whitespace-nowrap">
                      {new Date(enq.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-white">
                      <div>{enq.name}</div>
                      <div className="text-[11px] text-slate-400 font-normal">{enq.email}</div>
                      {enq.phone && (
                        <div className="text-[10px] text-[#FFA066] font-normal">{enq.phone}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-medium">
                      {enq.service || 'General'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate">
                      {enq.message}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={enq.status}
                        onChange={(e) => handleStatusChange(enq.id, e.target.value as any)}
                        className={`text-[10px] font-bold uppercase rounded-lg px-2 py-1 bg-[#091020] border transition-colors ${
                          enq.status === 'new'
                            ? 'text-blue-400 border-blue-500/40'
                            : enq.status === 'contacted'
                            ? 'text-amber-400 border-amber-500/40'
                            : enq.status === 'in_progress'
                            ? 'text-purple-400 border-purple-500/40'
                            : 'text-emerald-400 border-emerald-500/40'
                        }`}
                      >
                        <option value="new">NEW</option>
                        <option value="contacted">CONTACTED</option>
                        <option value="in_progress">IN PROGRESS</option>
                        <option value="closed">CLOSED</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedEnquiry(enq)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {enq.phone && (
                          <a
                            href={`https://wa.me/${enq.phone.replace(/\D/g, '')}?text=Hi%20${encodeURIComponent(enq.name)},%20thank%20you%20for%20contacting%20Aadvik%20Solutions.`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                            title="Reply on WhatsApp"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </a>
                        )}

                        <a
                          href={`mailto:${enq.email}?subject=Aadvik%20Solutions%20Follow-up%20for%20${encodeURIComponent(enq.name)}`}
                          className="p-1.5 rounded-lg text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                          title="Reply via Email"
                        >
                          <Mail className="w-4 h-4" />
                        </a>

                        <button
                          onClick={() => {
                            setEnquiryToDelete(enq);
                            setDeleteModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          title="Delete Inquiry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inquiry Detail Modal */}
      <Modal
        isOpen={Boolean(selectedEnquiry)}
        onClose={() => setSelectedEnquiry(null)}
        title="Inquiry Details"
        maxWidth="lg"
      >
        {selectedEnquiry && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-white/10 text-xs">
              <div>
                <span className="text-slate-400 uppercase tracking-wider block font-bold mb-1">Prospect Name</span>
                <span className="text-base font-bold text-white">{selectedEnquiry.name}</span>
              </div>
              <div>
                <span className="text-slate-400 uppercase tracking-wider block font-bold mb-1">Date Received</span>
                <span className="text-sm font-mono text-slate-300">
                  {new Date(selectedEnquiry.created_at).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-slate-400 uppercase tracking-wider block font-bold mb-1">Email Address</span>
                <a href={`mailto:${selectedEnquiry.email}`} className="text-sm text-[#FFA066] hover:underline font-semibold break-all">
                  {selectedEnquiry.email}
                </a>
              </div>
              <div>
                <span className="text-slate-400 uppercase tracking-wider block font-bold mb-1">Phone / WhatsApp</span>
                <span className="text-sm text-slate-300 font-semibold">
                  {selectedEnquiry.phone || 'Not provided'}
                </span>
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-400 uppercase tracking-wider block font-bold mb-1">Service Requested</span>
              <span className="text-sm font-semibold text-white px-3 py-1 rounded-lg bg-white/[0.04] inline-block border border-white/10">
                {selectedEnquiry.service || 'General Inquiry'}
              </span>
            </div>

            <div>
              <span className="text-xs text-slate-400 uppercase tracking-wider block font-bold mb-2">Full Project Brief</span>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                {selectedEnquiry.message}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-semibold">Update Status:</span>
                <select
                  value={selectedEnquiry.status}
                  onChange={(e) => handleStatusChange(selectedEnquiry.id, e.target.value as any)}
                  className="text-xs font-bold uppercase rounded-lg px-2.5 py-1.5 bg-[#0B1324] border border-white/15 text-white"
                >
                  <option value="new">NEW</option>
                  <option value="contacted">CONTACTED</option>
                  <option value="in_progress">IN PROGRESS</option>
                  <option value="closed">CLOSED</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                {selectedEnquiry.phone && (
                  <a
                    href={`https://wa.me/${selectedEnquiry.phone.replace(/\D/g, '')}?text=Hi%20${encodeURIComponent(selectedEnquiry.name)},%20we%20reviewed%20your%20inquiry%20regarding%20${encodeURIComponent(selectedEnquiry.service || 'our services')}.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-xs font-bold"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                )}

                <a
                  href={`mailto:${selectedEnquiry.email}?subject=Aadvik%20Solutions%20Follow-up%20for%20${encodeURIComponent(selectedEnquiry.name)}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Inquiry Deletion"
        maxWidth="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            Are you sure you want to permanently delete the inquiry from <strong className="text-white">"{enquiryToDelete?.name}"</strong>?
          </p>
          <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
            <Button onClick={() => setDeleteModalOpen(false)} variant="outline" size="sm">
              Cancel
            </Button>
            <Button onClick={handleDelete} variant="danger" size="sm">
              Delete Record
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
