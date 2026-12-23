import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, CheckCircle2, AlertCircle, Briefcase, Star } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { upsertProject, deleteProjectRecord } from '../../lib/supabase';
import { Project } from '../../types/database';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { ImageUploader } from '../../components/admin/ImageUploader';

export const AdminProjects: React.FC = () => {
  const { projects, refreshData } = useSite();
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  // Form State
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [client, setClient] = useState('');
  const [year, setYear] = useState('2024');
  const [category, setCategory] = useState<Project['category']>('branding');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [challenge, setChallenge] = useState('');
  const [solution, setSolution] = useState('');
  const [results, setResults] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [galleryText, setGalleryText] = useState('');
  const [featured, setFeatured] = useState(false);
  const [sortOrder, setSortOrder] = useState(1);
  const [published, setPublished] = useState(true);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const openCreateModal = () => {
    setEditingProject(null);
    setTitle('');
    setSlug('');
    setClient('');
    setYear(new Date().getFullYear().toString());
    setCategory('branding');
    setThumbnailUrl('');
    setSummary('');
    setChallenge('');
    setSolution('');
    setResults('');
    setTagsText('');
    setGalleryText('');
    setFeatured(false);
    setSortOrder(projects.length + 1);
    setPublished(true);
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEditModal = (p: Project) => {
    setEditingProject(p);
    setTitle(p.title);
    setSlug(p.slug);
    setClient(p.client);
    setYear(p.year);
    setCategory(p.category);
    setThumbnailUrl(p.thumbnail_url);
    setSummary(p.summary);
    setChallenge(p.challenge || '');
    setSolution(p.solution || '');
    setResults(p.results || '');
    setTagsText((p.tags || []).join(', '));
    setGalleryText((p.gallery_urls || []).join('\n'));
    setFeatured(p.featured);
    setSortOrder(p.sort_order || 1);
    setPublished(p.published);
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!editingProject) {
      setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSaving(true);

    const tags = tagsText
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const galleryUrls = galleryText
      .split('\n')
      .map(u => u.trim())
      .filter(u => u.length > 0);

    const payload: Project = {
      id: editingProject ? editingProject.id : `proj-${Date.now()}`,
      title,
      slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      client,
      year,
      category,
      thumbnail_url: thumbnailUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1200',
      summary,
      challenge,
      solution,
      results,
      tags,
      gallery_urls: galleryUrls,
      featured,
      sort_order: Number(sortOrder) || 0,
      published,
    };

    try {
      const res = await upsertProject(payload);
      if (res.success) {
        setSuccessMsg(editingProject ? 'Project case study updated!' : 'New case study published!');
        await refreshData();
        setModalOpen(false);
      } else {
        setErrorMsg(res.error || 'Failed to save project');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred while saving project');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (p: Project) => {
    const updated = { ...p, published: !p.published };
    await upsertProject(updated);
    await refreshData();
  };

  const handleDelete = async () => {
    if (!projectToDelete) return;
    await deleteProjectRecord(projectToDelete.id);
    await refreshData();
    setDeleteModalOpen(false);
    setProjectToDelete(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
            Portfolio Projects & Case Studies
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Publish client work, challenge-solution breakdowns, and commercial metric outcomes.
          </p>
        </div>

        <Button onClick={openCreateModal} variant="glow" size="sm" id="create-project-btn">
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Add New Project</span>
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

      {/* Projects Table */}
      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] uppercase tracking-wider text-slate-500 border-b border-white/10 bg-white/[0.02]">
              <tr>
                <th className="py-3 px-4">Thumbnail & Title</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Year</th>
                <th className="py-3 px-4">Featured</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.thumbnail_url}
                        alt={p.title}
                        className="w-12 h-9 object-cover rounded-lg bg-slate-900 border border-white/10 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-white text-sm">{p.title}</div>
                        <div className="text-[11px] text-slate-400 max-w-xs truncate">{p.summary}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-200 font-medium">
                    {p.client}
                  </td>
                  <td className="py-3.5 px-4 uppercase font-semibold text-[#FFA066] text-[11px]">
                    {p.category}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-400">
                    {p.year}
                  </td>
                  <td className="py-3.5 px-4">
                    {p.featured ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                        <Star className="w-3 h-3 fill-current" />
                        Featured
                      </span>
                    ) : (
                      <span className="text-slate-500 text-[10px]">—</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => handleTogglePublished(p)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold transition-colors ${
                        p.published
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-700/40 text-slate-400 border border-slate-600/30'
                      }`}
                    >
                      {p.published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{p.published ? 'Live' : 'Draft'}</span>
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(p)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                        title="Edit Project"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setProjectToDelete(p);
                          setDeleteModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        title="Delete Project"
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
        title={editingProject ? `Edit Project: ${editingProject.title}` : 'Add Portfolio Case Study'}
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
                Project Title *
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
                Client Organization *
              </label>
              <input
                type="text"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                required
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Discipline Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0B1324] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
              >
                <option value="branding">Branding</option>
                <option value="digital">Digital & Social</option>
                <option value="web">Web Development</option>
                <option value="event">Event Management</option>
                <option value="marketing">Performance Marketing</option>
                <option value="print">Printing Solutions</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Year Completed
              </label>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                required
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
              />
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

          <ImageUploader
            label="Thumbnail Hero Image"
            value={thumbnailUrl}
            onChange={(url) => setThumbnailUrl(url)}
            helperText="Main preview image shown on homepage and portfolio gallery."
          />

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Executive Summary *
            </label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00] resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                The Strategic Challenge
              </label>
              <textarea
                rows={3}
                value={challenge}
                onChange={(e) => setChallenge(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00] resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                The Solution Engineered
              </label>
              <textarea
                rows={3}
                value={solution}
                onChange={(e) => setSolution(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00] resize-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Commercial Results & Verified Outcomes
            </label>
            <input
              type="text"
              value={results}
              onChange={(e) => setResults(e.target.value)}
              placeholder="e.g. 480+ verified bookings, 3.4x lower cost per lead"
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Tags (Comma separated)
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="Brand Strategy, Logo Suite, Packaging"
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
            />
          </div>

          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 rounded text-[#FF6B00] focus:ring-[#FF6B00]"
              />
              <span className="text-xs font-medium text-slate-200">Highlight as Featured Project</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="w-4 h-4 rounded text-[#FF6B00] focus:ring-[#FF6B00]"
              />
              <span className="text-xs font-medium text-slate-200">Publish to live website</span>
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
            <Button onClick={() => setModalOpen(false)} variant="outline" size="sm">
              Cancel
            </Button>
            <Button type="submit" variant="glow" size="sm" loading={saving}>
              {editingProject ? 'Save Changes' : 'Create Case Study'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Project Deletion"
        maxWidth="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            Are you sure you want to permanently delete <strong className="text-white">"{projectToDelete?.title}"</strong>?
          </p>
          <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
            <Button onClick={() => setDeleteModalOpen(false)} variant="outline" size="sm">
              Cancel
            </Button>
            <Button onClick={handleDelete} variant="danger" size="sm">
              Delete Project
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
