import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, Star, CheckCircle, CheckCircle2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { upsertTestimonial, deleteTestimonialRecord } from '../../lib/supabase';
import { Testimonial } from '../../types/database';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { ImageUploader } from '../../components/admin/ImageUploader';

export const AdminTestimonials: React.FC = () => {
  const { testimonials, refreshData } = useSite();
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<Testimonial | null>(null);

  // Form State
  const [editingItem, setEditingItem] = useState<Testimonial | null>(null);
  const [clientName, setClientName] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [projectName, setProjectName] = useState('');
  const [isVerified, setIsVerified] = useState(true);
  const [sortOrder, setSortOrder] = useState(1);
  const [published, setPublished] = useState(true);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const openCreateModal = () => {
    setEditingItem(null);
    setClientName('');
    setCompany('');
    setRole('');
    setContent('');
    setRating(5);
    setAvatarUrl('');
    setProjectName('');
    setIsVerified(true);
    setSortOrder(testimonials.length + 1);
    setPublished(true);
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEditModal = (t: Testimonial) => {
    setEditingItem(t);
    setClientName(t.client_name);
    setCompany(t.company || '');
    setRole(t.role || '');
    setContent(t.content);
    setRating(t.rating || 5);
    setAvatarUrl(t.avatar_url || '');
    setProjectName(t.project_name || '');
    setIsVerified(t.is_verified);
    setSortOrder(t.sort_order || 1);
    setPublished(t.published);
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSaving(true);

    const payload: Testimonial = {
      id: editingItem ? editingItem.id : `test-${Date.now()}`,
      client_name: clientName,
      company,
      role,
      content,
      rating: Number(rating) || 5,
      avatar_url: avatarUrl,
      project_name: projectName,
      is_verified: isVerified,
      sort_order: Number(sortOrder) || 0,
      published,
    };

    try {
      const res = await upsertTestimonial(payload);
      if (res.success) {
        setSuccessMsg(editingItem ? 'Testimonial updated!' : 'New testimonial added!');
        await refreshData();
        setModalOpen(false);
      } else {
        setErrorMsg(res.error || 'Failed to save testimonial');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred while saving');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (t: Testimonial) => {
    const updated = { ...t, published: !t.published };
    await upsertTestimonial(updated);
    await refreshData();
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    await deleteTestimonialRecord(itemToDelete.id);
    await refreshData();
    setDeleteModalOpen(false);
    setItemToDelete(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
            Client Testimonials & Endorsements
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage authentic client reviews and verified corporate testimonials.
          </p>
        </div>

        <Button onClick={openCreateModal} variant="glow" size="sm" id="create-testimonial-btn">
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Add Testimonial</span>
        </Button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Testimonials List Table */}
      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] uppercase tracking-wider text-slate-500 border-b border-white/10 bg-white/[0.02]">
              <tr>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Organization & Role</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {testimonials.map((t) => (
                <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      {t.avatar_url ? (
                        <img
                          src={t.avatar_url}
                          alt={t.client_name}
                          className="w-9 h-9 rounded-full object-cover border border-white/10"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-slate-800 text-white font-bold flex items-center justify-center">
                          {t.client_name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-white text-sm">{t.client_name}</div>
                        {t.is_verified && (
                          <div className="text-[10px] text-emerald-400 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            <span>Verified</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-300">
                    <div>{t.company}</div>
                    <div className="text-[10px] text-slate-500">{t.role}</div>
                  </td>
                  <td className="py-3.5 px-4 text-[#FFA066] font-medium">
                    {t.project_name || 'General'}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-0.5 text-[#FF6B00]">
                      {[...Array(t.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => handleTogglePublished(t)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold transition-colors ${
                        t.published
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-700/40 text-slate-400 border border-slate-600/30'
                      }`}
                    >
                      {t.published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{t.published ? 'Live' : 'Draft'}</span>
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(t)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                        title="Edit Review"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setItemToDelete(t);
                          setDeleteModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        title="Delete Review"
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
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? `Edit Endorsement: ${editingItem.client_name}` : 'Add Testimonial'}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Client Name *
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                required
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Company / Organization
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Client Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Director"
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Rating (1-5)
              </label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0B1324] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
              >
                <option value={5}>5 Stars (Exceptional)</option>
                <option value={4}>4 Stars (Very Good)</option>
                <option value={3}>3 Stars (Average)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Sort Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                min={0}
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Associated Project Name
            </label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. Malhar Café Identity"
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
            />
          </div>

          <ImageUploader
            label="Avatar Photo URL"
            value={avatarUrl}
            onChange={(url) => setAvatarUrl(url)}
            helperText="Square headshot portrait or company logo"
          />

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Testimonial Quote *
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00] resize-none"
            />
          </div>

          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isVerified}
                onChange={(e) => setIsVerified(e.target.checked)}
                className="w-4 h-4 rounded text-[#FF6B00] focus:ring-[#FF6B00]"
              />
              <span className="text-xs font-medium text-slate-200">Mark as Verified Client</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="w-4 h-4 rounded text-[#FF6B00] focus:ring-[#FF6B00]"
              />
              <span className="text-xs font-medium text-slate-200">Display on live website</span>
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
            <Button onClick={() => setModalOpen(false)} variant="outline" size="sm">
              Cancel
            </Button>
            <Button type="submit" variant="glow" size="sm" loading={saving}>
              {editingItem ? 'Save Changes' : 'Add Testimonial'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Testimonial Deletion"
        maxWidth="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            Are you sure you want to permanently remove the review from <strong className="text-white">"{itemToDelete?.client_name}"</strong>?
          </p>
          <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
            <Button onClick={() => setDeleteModalOpen(false)} variant="outline" size="sm">
              Cancel
            </Button>
            <Button onClick={handleDelete} variant="danger" size="sm">
              Delete Testimonial
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
