import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

interface WhatsAppStatusResponse {
  ok: boolean;
  brand: string;
  business_number: string;
  webhook_url: string;
  legal_urls: {
    privacy_policy: string;
    terms_of_service: string;
    data_deletion: string;
  };
  graph_version: string;
  live_ready: boolean;
  tech_provider_ready: boolean;
  configured: Record<string, boolean>;
}

const FLAG_LABELS: Record<string, string> = {
  meta_app_id: 'Meta App ID (1591610159394028)',
  meta_app_secret: 'Meta App Secret (HMAC Webhook Verification)',
  meta_webhook_verify_token: 'Webhook Verify Token',
  meta_access_token: 'System User Permanent Access Token',
  meta_phone_number_id: 'Phone Number ID (1535053409696700)',
  meta_waba_id: 'WABA ID (3748038662018094)',
  gemini_ai_replies: 'Gemini AI Auto-Replies',
};

export const AdminOwnWhatsAppPage: React.FC = () => {
  const [status, setStatus] = useState<WhatsAppStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  const loadStatus = async () => {
    setLoading(true);
    setError('');
    try {
      const resp = await fetch('/api/whatsapp/status', { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = (await resp.json()) as WhatsAppStatusResponse;
      setStatus(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to reach /api/whatsapp/status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const copyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(''), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-widest text-[#FF6B00] mb-1">
            Official Meta Cloud API
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
            Own WhatsApp Automation
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Live status, webhook URLs, and Meta Tech Provider controls for <strong className="text-white">+91 75662 45566</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={loadStatus}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-white transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Live Status</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-200 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error} — (In local dev without Vercel serverless, open <code className="text-white">https://www.aadvik.solutions/api/whatsapp/status</code>.)</span>
        </div>
      )}

      {/* Top Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 space-y-1.5">
          <div className="text-[10.5px] uppercase tracking-wider text-slate-400 font-bold">
            Live Auto-Reply Status
          </div>
          <div className="flex items-center gap-2 text-lg font-extrabold text-white">
            {status?.live_ready ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span className="text-emerald-400">LIVE &amp; READY</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-amber-400" />
                <span className="text-amber-400">{loading ? 'Checking...' : 'Needs Config'}</span>
              </>
            )}
          </div>
          <div className="text-xs text-slate-400">Number: {status?.business_number || '+91 75662 45566'}</div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-1.5">
          <div className="text-[10.5px] uppercase tracking-wider text-slate-400 font-bold">
            Webhook HMAC Security
          </div>
          <div className="flex items-center gap-2 text-lg font-extrabold text-white">
            {status?.tech_provider_ready ? (
              <>
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span className="text-emerald-400">Verified</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-amber-400" />
                <span className="text-amber-400">Add App Secret</span>
              </>
            )}
          </div>
          <div className="text-xs text-slate-400">Graph API: {status?.graph_version || 'v21.0'}</div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-2.5">
          <div className="text-[10.5px] uppercase tracking-wider text-slate-400 font-bold">
            Quick Live Test
          </div>
          <a
            href="https://wa.me/917566245566?text=Hi"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white text-xs font-bold transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Send &ldquo;Hi&rdquo; to +91 75662 45566</span>
          </a>
        </div>
      </div>

      {/* Environment Variable Flags (Never shows secret values) */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white">Production Configuration Checklist</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Object.entries(FLAG_LABELS).map(([key, label]) => {
            const ok = Boolean(status?.configured?.[key]);
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/10"
              >
                <span className="text-xs font-medium text-slate-200">{label}</span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                    ok
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {loading ? '...' : ok ? 'Active' : 'Missing'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Copyable Endpoints */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white">Official Webhook &amp; Compliance URLs</h2>
        <div className="space-y-2.5">
          {[
            { key: 'webhook', label: 'Meta Webhook Callback URL', val: 'https://www.aadvik.solutions/api/webhooks/whatsapp' },
            { key: 'privacy', label: 'Privacy Policy URL', val: 'https://www.aadvik.solutions/privacy-policy' },
            { key: 'terms', label: 'Terms of Service URL', val: 'https://www.aadvik.solutions/terms-of-service' },
            { key: 'deletion', label: 'Data Deletion URL', val: 'https://www.aadvik.solutions/data-deletion' },
          ].map((row) => (
            <div
              key={row.key}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/10"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {row.label}
                </div>
                <div className="text-xs text-slate-200 font-mono truncate">{row.val}</div>
              </div>
              <button
                type="button"
                onClick={() => copyText(row.key, row.val)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-white shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedKey === row.key ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* External Consoles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Meta App Dashboard', href: 'https://developers.facebook.com/apps/1591610159394028/settings/basic/', external: true },
          { label: 'WhatsApp Manager Profile', href: 'https://business.facebook.com/latest/whatsapp_manager/phone_numbers/?business_id=1543992457370758&tab=phone-numbers&asset_id=3748038662018094', external: true },
          { label: 'Vercel Env Variables', href: 'https://vercel.com/atulkundley-gmailcoms-projects/aadviksolutions/settings/environment-variables', external: true },
          { label: 'Interactive Demo Console', href: '/services/whatsapp-automation/demo', external: false },
        ].map((item) =>
          item.external ? (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 px-4 py-3.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-xs font-semibold text-slate-200 transition-colors"
            >
              <span>{item.label}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
            </a>
          ) : (
            <Link
              key={item.label}
              to={item.href}
              className="flex items-center justify-between gap-2 px-4 py-3.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-xs font-semibold text-slate-200 transition-colors"
            >
              <span>{item.label}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
            </Link>
          )
        )}
      </div>
    </div>
  );
};
