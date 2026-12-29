import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  Paperclip,
  PenLine,
  RefreshCw,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { supabase, uploadAssetFile } from '../../lib/supabase';

interface ApprovedTemplate {
  name: string;
  language: string;
  category: string;
  body_preview: string;
}

interface SendResult {
  phone: string;
  ok: boolean;
  wa_message_id?: string | null;
  error?: string;
}

function parsePhonesFromText(raw: string): string[] {
  const tokens = raw.split(/[,\n;\r]+/);
  const cleaned = new Set<string>();
  for (const tok of tokens) {
    const digits = tok.replace(/\D/g, '');
    if (!digits) continue;
    if (digits.length === 10 && /^[6-9]/.test(digits)) cleaned.add(`91${digits}`);
    else if (digits.length === 11 && digits.startsWith('0')) cleaned.add(`91${digits.slice(1)}`);
    else if (digits.length >= 10 && digits.length <= 15) cleaned.add(digits);
  }
  return Array.from(cleaned);
}

export const WhatsAppBulkComposer: React.FC<{ onSent?: () => void }> = ({ onSent }) => {
  const [mode, setMode] = useState<'template' | 'free'>('template');
  const [numbersInput, setNumbersInput] = useState('');
  const [messageText, setMessageText] = useState('');
  const [rewriting, setRewriting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);

  // Approved Meta templates state
  const [templates, setTemplates] = useState<ApprovedTemplate[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [selectedTpl, setSelectedTpl] = useState('hello_world');
  const [tplParamsInput, setTplParamsInput] = useState('');

  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'document' | ''>('');
  const [mediaFilename, setMediaFilename] = useState('');

  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [results, setResults] = useState<SendResult[] | null>(null);

  const parsedRecipients = useMemo(() => parsePhonesFromText(numbersInput), [numbersInput]);

  const getToken = useCallback(async () => {
    if (!supabase) throw new Error('Supabase session unavailable.');
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) throw new Error('Session expired. Please sign in again.');
    return session.access_token;
  }, []);

  const loadTemplates = useCallback(async () => {
    setLoadingTemplates(true);
    try {
      const token = await getToken();
      const resp = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: 'list_templates' }),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data.ok && Array.isArray(data.templates)) {
        setTemplates(data.templates);
        if (data.templates.length > 0 && !data.templates.some((t: ApprovedTemplate) => t.name === selectedTpl)) {
          setSelectedTpl(data.templates[0].name);
        }
      }
    } catch {
      // Non-fatal fallback
    } finally {
      setLoadingTemplates(false);
    }
  }, [getToken, selectedTpl]);

  useEffect(() => {
    loadTemplates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeTemplateObj = useMemo(
    () => templates.find((t) => t.name === selectedTpl) || null,
    [templates, selectedTpl]
  );

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const extracted = parsePhonesFromText(text);
    if (extracted.length === 0) {
      setErr('No valid phone numbers found in the uploaded file.');
      return;
    }
    const merged = Array.from(new Set([...parsedRecipients, ...extracted]));
    setNumbersInput(merged.join(', '));
    setMsg(`Loaded ${extracted.length} number(s) from ${file.name} (${merged.length} total unique).`);
    setErr('');
    e.target.value = '';
  };

  const handleAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr('');
    setMsg('');
    try {
      const res = await uploadAssetFile(file);
      if (!res.success || !res.url) throw new Error(res.error || 'Upload failed.');
      const isImg = file.type.startsWith('image/');
      setMediaUrl(res.url);
      setMediaType(isImg ? 'image' : 'document');
      setMediaFilename(file.name);
      setMsg(`Attached ${file.name} successfully.`);
    } catch (er: any) {
      setErr(er?.message || 'Could not upload file. You can also paste a public HTTPS URL below.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAiPolish = async () => {
    if (!messageText.trim()) {
      setErr('Type a rough draft message first, then click Polish with AI.');
      return;
    }
    setRewriting(true);
    setErr('');
    setMsg('');
    try {
      const token = await getToken();
      const resp = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: 'rewrite', text: messageText.trim() }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) throw new Error(data.error || 'AI rewrite failed.');
      setMessageText(data.rewritten);
      setMsg('Message polished with AI — review and send when ready.');
    } catch (er: any) {
      setErr(er?.message || 'AI rewrite error.');
    } finally {
      setRewriting(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    setResults(null);
    if (parsedRecipients.length === 0) {
      setErr('Enter at least one valid phone number (comma-separated for multiple).');
      return;
    }
    if (mode === 'free' && !messageText.trim() && !mediaUrl) {
      setErr('Write a message or attach an image/PDF/file.');
      return;
    }
    if (mode === 'template' && !selectedTpl.trim()) {
      setErr('Select an approved Meta template first.');
      return;
    }
    setSending(true);
    try {
      const token = await getToken();
      const tplParams = tplParamsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const payload =
        mode === 'template'
          ? {
              recipients: parsedRecipients,
              template_name: selectedTpl.trim(),
              template_language: activeTemplateObj?.language || 'en_US',
              template_params: tplParams,
            }
          : {
              recipients: parsedRecipients,
              text: messageText.trim(),
              ...(mediaUrl
                ? { media_url: mediaUrl, media_type: mediaType || 'document', media_filename: mediaFilename }
                : {}),
            };
      const resp = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok && !data.results) throw new Error(data.error || 'Send failed.');
      setResults(data.results || []);
      setMsg(`Finished: ${data.sent_count || 0} sent, ${data.failed_count || 0} failed.`);
      if (data.sent_count > 0 && onSent) onSent();
    } catch (er: any) {
      setErr(er?.message || 'Failed to send messages.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Send / Bulk WhatsApp Message
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Enter one number, multiple comma-separated numbers, or upload a CSV/TXT list. Attach an image, PDF, or file and polish your text with AI.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
          {parsedRecipients.length} Recipient{parsedRecipients.length === 1 ? '' : 's'} Ready
        </span>
      </div>

      <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
        <button
          type="button"
          onClick={() => setMode('template')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
            mode === 'template' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Approved Template (Works Anytime)
        </button>
        <button
          type="button"
          onClick={() => setMode('free')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
            mode === 'free' ? 'bg-[#FF6B00] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Free Message / Media (24h Window)
        </button>
      </div>

      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-[11.5px] text-amber-900">
        {mode === 'template' ? (
          <span><strong>Best for Cold &amp; Bulk Numbers:</strong> Approved Meta Templates deliver immediately even if the customer has never messaged <strong>+91 75662 45566</strong> before.</span>
        ) : (
          <span><strong>24-Hour Rule:</strong> Free-form text, image, and PDF messages deliver only to customers who messaged <strong>+91 75662 45566</strong> within the last <strong>24 hours</strong>.</span>
        )}
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}
      {err && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{err}</span>
        </div>
      )}

      <form onSubmit={handleSend} className="space-y-5">
        {/* Recipients + Upload List */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-slate-700">
              Recipient Numbers (comma-separated or one per line)
            </label>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>Upload CSV / TXT List</span>
              <input type="file" accept=".csv,.txt" className="hidden" onChange={handleCsvUpload} />
            </label>
          </div>
          <textarea
            rows={3}
            value={numbersInput}
            onChange={(e) => setNumbersInput(e.target.value)}
            placeholder="9826123456, 9876543210, +91 90000 11111"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:border-[#FF6B00] focus:outline-none"
          />
          {parsedRecipients.length > 0 && (
            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
              {parsedRecipients.slice(0, 20).map((p) => (
                <span key={p} className="px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-[10.5px] font-mono font-semibold text-[#EA580C]">
                  +{p}
                </span>
              ))}
              {parsedRecipients.length > 20 && (
                <span className="px-2 py-0.5 text-[10.5px] font-semibold text-slate-500">
                  +{parsedRecipients.length - 20} more
                </span>
              )}
            </div>
          )}
        </div>

        {mode === 'template' ? (
          <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-700">
                Select Approved Meta Template
              </label>
              <button
                type="button"
                onClick={loadTemplates}
                disabled={loadingTemplates}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
              >
                <RefreshCw className={`w-3 h-3 ${loadingTemplates ? 'animate-spin' : ''}`} />
                <span>Refresh Templates</span>
              </button>
            </div>
            <select
              value={selectedTpl}
              onChange={(e) => setSelectedTpl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
            >
              {templates.length > 0 ? (
                templates.map((t) => (
                  <option key={`${t.name}-${t.language}`} value={t.name}>
                    {t.name} ({t.language} · {t.category})
                  </option>
                ))
              ) : (
                <option value="hello_world">hello_world (en_US · Default Meta Test)</option>
              )}
            </select>
            {activeTemplateObj?.body_preview && (
              <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 whitespace-pre-wrap">
                {activeTemplateObj.body_preview}
              </div>
            )}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Body Variables if template uses {'{{1}}, {{2}}'} (comma-separated, optional)
              </label>
              <input
                value={tplParamsInput}
                onChange={(e) => setTplParamsInput(e.target.value)}
                placeholder="e.g. Rahul, Aadvik Solutions"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
              />
            </div>
          </div>
        ) : (
          <>
            {/* Message + AI Polish */}
            <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-slate-700">Message Text / Caption</label>
            <button
              type="button"
              onClick={handleAiPolish}
              disabled={rewriting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 border border-orange-200 text-xs font-bold text-[#EA580C] disabled:opacity-60"
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>{rewriting ? 'Polishing...' : 'Polish with AI'}</span>
            </button>
          </div>
          <textarea
            rows={4}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Write your rough message in English, Hindi, or Hinglish — click 'Polish with AI' to refine it cleanly..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-[#FF6B00] focus:outline-none"
          />
        </div>

        {/* Attachment (Image / PDF / File) */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Paperclip className="w-3.5 h-3.5 text-slate-500" />
              <span>Attach Image, PDF or File (optional)</span>
            </label>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>{uploading ? 'Uploading...' : 'Choose File'}</span>
              <input
                type="file"
                accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                className="hidden"
                onChange={handleAttachment}
                disabled={uploading}
              />
            </label>
          </div>

          {mediaUrl ? (
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                {mediaType === 'image' ? (
                  <ImageIcon className="w-4 h-4 text-[#FF6B00] shrink-0" />
                ) : (
                  <FileText className="w-4 h-4 text-[#FF6B00] shrink-0" />
                )}
                <span className="font-semibold text-slate-800 truncate">
                  {mediaFilename || mediaUrl}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMediaUrl('');
                  setMediaType('');
                  setMediaFilename('');
                }}
                className="text-slate-400 hover:text-rose-600"
                aria-label="Remove attachment"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <input
              type="url"
              value={mediaUrl}
              onChange={(e) => {
                const v = e.target.value.trim();
                setMediaUrl(v);
                if (v) {
                  setMediaType(/\.(png|jpe?g|webp|gif)(\?|$)/i.test(v) ? 'image' : 'document');
                  setMediaFilename(v.split('/').pop()?.split('?')[0] || 'file');
                }
              }}
              placeholder="Or paste a public HTTPS image/PDF URL (optional)"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:border-[#FF6B00] focus:outline-none"
            />
          )}
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={sending || parsedRecipients.length === 0}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white text-sm font-bold shadow-sm disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          <span>
            {sending
              ? `Sending to ${parsedRecipients.length}...`
              : `Send to ${parsedRecipients.length || 0} Recipient${parsedRecipients.length === 1 ? '' : 's'}`}
          </span>
        </button>
      </form>

      {/* Per-recipient Delivery Report */}
      {results && results.length > 0 && (
        <div className="pt-4 border-t border-slate-200 space-y-2">
          <div className="text-xs font-bold text-slate-700">Delivery Report</div>
          <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs">
            {results.map((r) => (
              <div key={r.phone} className="px-3.5 py-2 flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-slate-800">+{r.phone}</span>
                {r.ok ? (
                  <span className="text-emerald-700 font-bold">Sent</span>
                ) : (
                  <span className="text-rose-600 font-semibold truncate max-w-xs">{r.error || 'Failed'}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
