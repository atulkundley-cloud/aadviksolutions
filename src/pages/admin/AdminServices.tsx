import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { upsertService, deleteServiceRecord } from '../../lib/supabase';
import { Service } from '../../types/database';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { IconRenderer } from '../../components/ui/IconRenderer';
import { ImageUploader } from '../../components/admin/ImageUploader';

export const AdminServices: React.FC = () => {
  const { services, refreshData } = useSite();
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState<Service | null>(null);

  // Form State
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [icon, setIcon] = useState('Sparkles');
  const [imageUrl, setImageUrl] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [sortOrder, setSortOrder] = useState(1);
  const [published, setPublished] = useState(true);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const availableIcons = [
    'MessageSquare',
    'Palette',
    'Share2',
    'Layers',
    'TrendingUp',
    'Code',
    'Calendar',
    'Megaphone',
    'Printer',
    'Sparkles',
    'Shield',
    'Target',
  ];

  const openCreateModal = () => {
    setEditingService(null);
    setTitle('');
    setSlug('');
    setShortDesc('');
    setFullDesc('');
    setIcon('Sparkles');
    setImageUrl('');
    setFeaturesText('');
    setSortOrder(services.length + 1);
    setPublished(true);
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEditModal = (s: Service) => {
    setEditingService(s);
    setTitle(s.title);
    setSlug(s.slug);
    setShortDesc(s.short_description);
    setFullDesc(s.full_description || '');
    setIcon(s.icon || 'Sparkles');
    setImageUrl(s.image_url || '');
    setFeaturesText((s.features || []).join('\n'));
    setSortOrder(s.sort_order || 1);
    setPublished(s.published);
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!editingService) {
      setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSaving(true);

    const features = featuresText
      .split('\n')
      .map(f => f.trim())
      .filter(f => f.length > 0);

    const payload: Service = {
      id: editingService ? editingService.id : `srv-${Date.now()}`,
      title,
      slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      short_description: shortDesc,
      full_description: fullDesc,
      icon,
      image_url: imageUrl || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200',
      features,
      sort_order: Number(sortOrder) || 0,
      published,
    };

    try {
      const res = await upsertService(payload);
      if (res.success) {
        setSuccessMsg(editingService ? 'Service updated successfully!' : 'New service created!');
        await refreshData();
        setModalOpen(false);
      } else {
        setErrorMsg(res.error || 'Failed to save service');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred while saving');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (s: Service) => {
    const updated = { ...s, published: !s.published };
    await upsertService(updated);
    await refreshData();
  };

  const handleDelete = async () => {
    if (!serviceToDelete) return;
    await deleteServiceRecord(serviceToDelete.id);
    await refreshData();
    setDeleteModalOpen(false);
    setServiceToDelete(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
            Core Services & Disciplines
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage, publish, unpublish, and reorder company service offerings.
          </p>
        </div>

        <Button onClick={openCreateModal} variant="glow" size="sm" id="create-service-btn">
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Add New Service</span>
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

      {/* Services List Table */}
      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] uppercase tracking-wider text-slate-500 border-b border-white/10 bg-white/[0.02]">
              <tr>
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Icon & Title</th>
                <th className="py-3 px-4">Slug</th>
                <th className="py-3 px-4">Features</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {services.map((s) => (
                <tr key={s.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3.5 px-4 font-mono text-slate-400 font-bold">
                    #{s.sort_order}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-[#FF6B00] flex items-center justify-center shrink-0">
                        <IconRenderer name={s.icon} className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-white text-sm">{s.title}</div>
                        <div className="text-[11px] text-slate-400 max-w-sm truncate">{s.short_description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-400">
                    /{s.slug}
                  </td>
                  <td className="py-3.5 px-4 text-slate-400">
                    {s.features?.length || 0} items
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => handleTogglePublished(s)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold transition-colors ${
                        s.published
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-700/40 text-slate-400 border border-slate-600/30'
                      }`}
                    >
                      {s.published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{s.published ? 'Published' : 'Draft'}</span>
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(s)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                        title="Edit Service"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setServiceToDelete(s);
                          setDeleteModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        title="Delete Service"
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
        title={editingService ? `Edit Service: ${editingService.title}` : 'Create New Service'}
        maxWidth="2xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Service Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                required
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                URL Slug *
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Icon Symbol
              </label>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0B1324] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
              >
                {availableIcons.map((ic) => (
                  <option key={ic} value={ic}>{ic}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Display Sort Order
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
              Short Description (Card Summary) *
            </label>
            <input
              type="text"
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              required
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Full Description (Services Detail Page)
            </label>
            <textarea
              rows={3}
              value={fullDesc}
              onChange={(e) => setFullDesc(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00] resize-none"
            />
          </div>

          <ImageUploader
            label="Service Header Image"
            value={imageUrl}
            onChange={(url) => setImageUrl(url)}
            helperText="Provide image URL or upload file to Supabase Storage"
          />

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Features & Deliverables (One per line)
            </label>
            <textarea
              rows={4}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              placeholder="Official Meta Green Tick Verification&#10;Automated Chatbots&#10;CRM Integration"
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00] font-mono text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="service-published-check"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="w-4 h-4 rounded text-[#FF6B00] focus:ring-[#FF6B00]"
            />
            <label htmlFor="service-published-check" className="text-xs font-medium text-slate-200">
              Publish service to public website immediately
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
            <Button onClick={() => setModalOpen(false)} variant="outline" size="sm">
              Cancel
            </Button>
            <Button type="submit" variant="glow" size="sm" loading={saving}>
              {editingService ? 'Save Changes' : 'Create Service'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Service Deletion"
        maxWidth="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            Are you sure you want to delete the service <strong className="text-white">"{serviceToDelete?.title}"</strong>? This will remove it from the public website.
          </p>
          <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
            <Button onClick={() => setDeleteModalOpen(false)} variant="outline" size="sm">
              Cancel
            </Button>
            <Button onClick={handleDelete} variant="danger" size="sm">
              Delete Service
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
