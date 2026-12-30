import React, { useEffect, useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Handshake,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import {
  getAssociates,
  upsertAssociate,
  deleteAssociateRecord,
} from '../../lib/supabase';
import { Associate } from '../../types/database';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { ImageUploader } from '../../components/admin/ImageUploader';

export const AdminAssociates: React.FC = () => {
  const { refreshData } = useSite();
  const [items, setItems] = useState<Associate[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<Associate | null>(null);

  // Form State
  const [editingItem, setEditingItem] = useState<Associate | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [sortOrder, setSortOrder] = useState(1);
  const [published, setPublished] = useState(true);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadList = async () => {
    setLoading(true);
    const data = await getAssociates(false);
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    loadList();
  }, []);

  const openCreateModal = () => {
    setEditingItem(null);
    setName('');
    setCategory('');
    setDescription('');
    setLogoUrl('');
    setWebsiteUrl('');
    setSortOrder(items.length + 1);
    setPublished(true);
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEditModal = (a: Associate) => {
    setEditingItem(a);
    setName(a.name);
    setCategory(a.category || '');
    setDescription(a.description || '');
    setLogoUrl(a.logo_url || '');
    setWebsiteUrl(a.website_url || '');
    setSortOrder(a.sort_order || 1);
    setPublished(a.published);
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Associate name is required.');
      return;
    }
    setErrorMsg('');
    setSaving(true);

    const payload: Associate = {
      id: editingItem ? editingItem.id : `assoc-${Date.now()}`,
      name: name.trim(),
      category: category.trim(),
      description: description.trim(),
      logo_url: logoUrl.trim(),
      website_url: websiteUrl.trim(),
      sort_order: Number(sortOrder) || 0,
      published,
    };

    const res = await upsertAssociate(payload);
    setSaving(false);

    if (res.success) {
      setModalOpen(false);
      setSuccessMsg(
        editingItem ? 'Associate updated successfully.' : 'Associate added successfully.'
      );
      await loadList();
      await refreshData();
      setTimeout(() => setSuccessMsg(''), 3500);
    } else {
      setErrorMsg(res.error || 'Failed to save associate.');
    }
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    await deleteAssociateRecord(itemToDelete.id);
    setDeleteModalOpen(false);
    setItemToDelete(null);
    setSuccessMsg('Associate removed.');
    await loadList();
    await refreshData();
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleTogglePublished = async (item: Associate) => {
    await upsertAssociate({ ...item, published: !item.published });
    await loadList();
    await refreshData();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display flex items-center gap-2.5">
            <Handshake className="w-7 h-7 text-[#FF6B00]" />
            <span>Our Associates</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Add, edit, or reorder your partner logos, names, categories, descriptions, and website links shown on the homepage.
          </p>
        </div>
        <Button onClick={openCreateModal} variant="primary" size="md">
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Add Associate</span>
        </Button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Loading associates...
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <p className="text-base font-bold text-slate-900">No associates added yet</p>
          <p className="text-xs text-slate-500">Click &quot;Add Associate&quot; to add your first partner logo and profile.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="w-full h-24 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center p-3 mb-4 overflow-hidden">
                  {item.logo_url ? (
                    <img
                      src={item.logo_url}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-xs font-bold text-slate-400">No Logo</span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-50 text-[#EA580C] border border-orange-200">
                    {item.category || 'Associate'}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.published
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {item.published ? 'Visible' : 'Hidden'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900">{item.name}</h3>
                {item.description && (
                  <p className="text-xs text-slate-600 mt-1 line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>
                )}
                {item.website_url && (
                  <a
                    href={item.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#EA580C] hover:underline mt-2"
                  >
                    <span>Website</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-slate-400">
                  Order: {item.sort_order}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleTogglePublished(item)}
                    title={item.published ? 'Hide from homepage' : 'Show on homepage'}
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                  >
                    {item.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    title="Edit"
                    className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-orange-50 hover:text-[#EA580C] hover:border-orange-200"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setItemToDelete(item);
                      setDeleteModalOpen(true);
                    }}
                    title="Delete"
                    className="p-2 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 hover:border-red-200"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Associate' : 'Add New Associate'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {errorMsg}
            </div>
          )}

          <ImageUploader
            label="Associate Logo"
            value={logoUrl}
            onChange={(url) => setLogoUrl(url)}
            helperText="Upload PNG/JPG/WebP logo or paste an image URL."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="e.g. Lakshya Studios"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Production Partner"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Short description of this associate..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-[#FF6B00]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Website URL (Optional)
              </label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Sort Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="rounded border-slate-300 text-[#FF6B00] focus:ring-[#FF6B00]"
            />
            <span>Published (show on homepage)</span>
          </label>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={saving}>
              {editingItem ? 'Save Changes' : 'Add Associate'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Associate?"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to remove <strong>{itemToDelete?.name}</strong> from Our Associates?
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleDelete}
              className="!bg-red-600 hover:!bg-red-700"
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
