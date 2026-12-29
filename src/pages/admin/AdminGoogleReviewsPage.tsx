import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  PenLine,
  CheckCircle2,
  Copy,
  Edit2,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  Send,
  Star,
  Trash2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface GoogleReviewRow {
  id: string;
  google_review_id: string | null;
  reviewer_name: string;
  reviewer_photo_url: string | null;
  rating: number;
  comment: string;
  review_time: string;
  owner_reply: string | null;
  reply_source: 'ai' | 'manual' | 'google_synced';
  reply_status: 'pending' | 'draft' | 'posted' | 'local_only';
  replied_at: string | null;
  published: boolean;
}

interface StatusFlags {
  live_places_connected: boolean;
  live_gbp_connected: boolean;
  gemini_ai_enabled: boolean;
  review_share_url: string;
}

export const AdminGoogleReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<GoogleReviewRow[]>([]);
  const [flags, setFlags] = useState<StatusFlags>({
    live_places_connected: false,
    live_gbp_connected: false,
    gemini_ai_enabled: false,
    review_share_url: 'https://g.page/r/CVVx0MWMTtM-EBM/review',
  });
  const [loading, setLoading] = useState(true);
  const [missingTable, setMissingTable] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [draftingId, setDraftingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Add manual review form
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErr('');
    setMissingTable(false);
    try {
      const statusResp = await fetch('/api/google-reviews/sync', { cache: 'no-store' });
      if (statusResp.ok) {
        const s = await statusResp.json();
        setFlags({
          live_places_connected: Boolean(s.live_places_connected),
          live_gbp_connected: Boolean(s.live_gbp_connected),
          gemini_ai_enabled: Boolean(s.gemini_ai_enabled),
          review_share_url: s.review_share_url || 'https://g.page/r/CVVx0MWMTtM-EBM/review',
        });
      }

      if (!supabase) {
        setErr('Supabase is not connected.');
        return;
      }

      const { data, error } = await supabase
        .from('google_reviews')
        .select('*')
        .order('review_time', { ascending: false });

      if (error) {
        if (error.message?.toLowerCase().includes('google_reviews')) {
          setMissingTable(true);
        } else {
          setErr(error.message);
        }
        return;
      }

      setReviews((data || []) as GoogleReviewRow[]);
    } catch (e: any) {
      setErr(e?.message || 'Failed to load reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const getToken = async () => {
    if (!supabase) throw new Error('Supabase not connected');
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) throw new Error('Session expired. Please sign in again.');
    return session.access_token;
  };

  const handleSync = async () => {
    setSyncing(true);
    setMsg('');
    setErr('');
    try {
      const token = await getToken();
      const resp = await fetch('/api/google-reviews/sync', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await resp.json().catch(() => ({}));
      if (data.needs_config) {
        setMsg(data.message);
      } else if (!resp.ok || !data.ok) {
        setErr(data.error || 'Sync failed.');
      } else {
        setMsg(`Synced ${data.synced || 0} reviews from Google Places API!`);
        await loadAll();
      }
    } catch (e: any) {
      setErr(e?.message || 'Sync error.');
    } finally {
      setSyncing(false);
    }
  };

  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !newName.trim()) return;
    setErr('');
    setMsg('');
    const { error } = await supabase.from('google_reviews').insert({
      google_review_id: `manual_${Date.now()}`,
      reviewer_name: newName.trim(),
      rating: newRating,
      comment: newComment.trim(),
      review_time: new Date().toISOString(),
      published: true,
    });
    if (error) {
      setErr(error.message);
      return;
    }
    setNewName('');
    setNewRating(5);
    setNewComment('');
    setShowAdd(false);
    setMsg('Review added and published on website!');
    await loadAll();
  };

  const handleAiReply = async (review: GoogleReviewRow) => {
    setDraftingId(review.id);
    setErr('');
    setMsg('');
    try {
      const token = await getToken();
      const resp = await fetch('/api/google-reviews/ai-reply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reviewer_name: review.reviewer_name,
          rating: review.rating,
          comment: review.comment,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) throw new Error(data.error || 'AI reply failed.');
      setEditingId(review.id);
      setDraftText(data.reply);
      setMsg('Gemini AI reply drafted — review & click Save Reply!');
    } catch (e: any) {
      setErr(e?.message || 'AI generation error.');
    } finally {
      setDraftingId(null);
    }
  };

  const handleSaveReply = async (review: GoogleReviewRow, source: 'ai' | 'manual' = 'ai') => {
    if (!draftText.trim()) return;
    setErr('');
    setMsg('');
    try {
      const token = await getToken();
      const resp = await fetch('/api/google-reviews/reply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: review.id,
          google_review_id: review.google_review_id,
          owner_reply: draftText.trim(),
          reply_source: source,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) throw new Error(data.error || 'Failed to save reply.');
      setEditingId(null);
      setDraftText('');
      setMsg(
        data.pushed_to_google
          ? 'Reply published live on Google & website!'
          : data.note || 'Reply saved on website!'
      );
      await loadAll();
    } catch (e: any) {
      setErr(e?.message || 'Save reply error.');
    }
  };

  const handleDeleteReply = async (review: GoogleReviewRow) => {
    setErr('');
    setMsg('');
    try {
      const token = await getToken();
      const resp = await fetch('/api/google-reviews/reply', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: review.id,
          google_review_id: review.google_review_id,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) throw new Error(data.error || 'Delete reply failed.');
      setMsg('Owner reply deleted.');
      await loadAll();
    } catch (e: any) {
      setErr(e?.message || 'Delete reply error.');
    }
  };

  const handleTogglePublished = async (review: GoogleReviewRow) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('google_reviews')
      .update({ published: !review.published })
      .eq('id', review.id);
    if (error) {
      setErr(error.message);
      return;
    }
    await loadAll();
  };

  const handleDeleteReview = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('google_reviews').delete().eq('id', id);
    if (error) {
      setErr(error.message);
      return;
    }
    setMsg('Review deleted.');
    await loadAll();
  };

  const copyReply = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C] mb-1">
            Google Reviews &amp; Gemini AI
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
            Google Reviews Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Display reviews live on <strong>www.aadvik.solutions</strong>, draft replies with Gemini AI, and edit/delete replies from one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAdd((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 text-[#FF6B00]" />
            <span>Add Review</span>
          </button>

          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white text-xs font-bold shadow-sm disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing...' : 'Sync from Google'}</span>
          </button>
        </div>
      </div>

      {/* Honest Connection Flags */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          {
            label: 'Google Places API (Auto Sync)',
            ok: flags.live_places_connected,
            hint: 'Add GOOGLE_PLACES_API_KEY + GOOGLE_PLACE_ID',
            inactiveLabel: 'Needs Keys',
          },
          {
            label: 'Google Business Profile API (Push Replies)',
            ok: flags.live_gbp_connected,
            hint: flags.live_gbp_connected
              ? 'Connected via GOOGLE_GBP_* OAuth'
              : 'Awaiting Google approval (Case 5-3455000042383)',
            inactiveLabel: 'Pending Approval',
          },
          {
            label: 'Gemini AI Auto-Reply Drafting',
            ok: flags.gemini_ai_enabled,
            hint: 'Powered by GEMINI_API_KEY',
            inactiveLabel: 'Needs Keys',
          },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">{item.label}</div>
              <div className="text-[11px] text-slate-500 truncate">{item.hint}</div>
            </div>
            <span
              className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shrink-0 ${
                item.ok
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {item.ok ? 'Active' : item.inactiveLabel}
            </span>
          </div>
        ))}
      </div>

      {missingTable && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <strong>One-time setup:</strong> Run{' '}
          <code>supabase/migrations/20261228000000_google_reviews.sql</code> in Supabase SQL Editor, then refresh this page!
        </div>
      )}

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {err && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{err}</span>
        </div>
      )}

      {/* Manual Review Form */}
      {showAdd && (
        <form
          onSubmit={handleAddManual}
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
        >
          <div className="text-sm font-bold text-slate-900">Add Google Review Manually</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Reviewer name *"
              required
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            />
            <select
              value={newRating}
              onChange={(e) => setNewRating(Number(e.target.value))}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Stars
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Review text (optional for star-only ratings)"
            rows={2}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#FF6B00] text-white text-xs font-bold"
            >
              Save Review
            </button>
          </div>
        </form>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            Loading Google reviews...
          </div>
        ) : reviews.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
            <Star className="w-8 h-8 text-amber-400 mx-auto" />
            <div className="text-base font-bold text-slate-900">No Google reviews synced yet</div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Click <strong>Add Review</strong> to add existing reviews right now, or configure Google Places API keys for automatic live syncing.
            </p>
            <a
              href={flags.review_share_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA580C] hover:underline"
            >
              <span>Share Google Review Link</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : (
          reviews.map((review) => {
            const isEditing = editingId === review.id;
            return (
              <div
                key={review.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {review.reviewer_name}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[#FF6B00]">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </span>
                      {!review.published && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                          Hidden
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {new Date(review.review_time).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAiReply(review)}
                      disabled={draftingId === review.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#EA580C] text-[11px] font-bold disabled:opacity-50"
                    >
                      <PenLine className="w-3.5 h-3.5" />
                      <span>{draftingId === review.id ? 'Drafting...' : 'AI Reply'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePublished(review)}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600"
                      title={review.published ? 'Hide from website' : 'Show on website'}
                    >
                      {review.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(review.id)}
                      className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                      title="Delete review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {review.comment || <em className="text-slate-400">Star-only rating (no written comment)</em>}
                </p>

                {/* Existing Owner Reply */}
                {review.owner_reply && !isEditing && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#EA580C]">
                        Owner Reply ({review.reply_status === 'posted' ? 'Live on Google' : 'Website Only'})
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => copyReply(review.id, review.owner_reply || '')}
                          className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedId === review.id ? 'Copied' : 'Copy'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(review.id);
                            setDraftText(review.owner_reply || '');
                          }}
                          className="text-[11px] font-semibold text-slate-600 hover:text-[#EA580C] inline-flex items-center gap-1"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReply(review)}
                          className="text-[11px] font-semibold text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800">{review.owner_reply}</p>
                  </div>
                )}

                {/* Inline Reply Editor */}
                {isEditing && (
                  <div className="space-y-2.5 pt-2 border-t border-slate-100">
                    <textarea
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      rows={3}
                      placeholder="Write or refine owner reply..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-orange-100"
                    />
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => copyReply(review.id, draftText)}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedId === review.id ? 'Copied' : 'Copy for Google'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setDraftText('');
                        }}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveReply(review, 'ai')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white text-xs font-bold"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Save Reply</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
