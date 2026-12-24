import React, { useEffect, useState } from 'react';
import { Download, Lock, LogOut, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AdminOwnWhatsAppPage } from './AdminOwnWhatsAppPage';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const WhatsAppStandaloneApp: React.FC = () => {
  const { isAdmin, loading, login, logout, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  // Configure dedicated PWA manifest, title, theme-color, and service worker for /whatsapp-app
  useEffect(() => {
    document.title = 'Aadvik Solutions WhatsApp';

    let manifestLink = document.head.querySelector('link[rel="manifest"]') as HTMLLinkElement | null;
    if (!manifestLink) {
      manifestLink = document.createElement('link');
      manifestLink.rel = 'manifest';
      document.head.appendChild(manifestLink);
    }
    manifestLink.href = '/manifest-whatsapp.json';

    let themeMeta = document.head.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
    if (!themeMeta) {
      themeMeta = document.createElement('meta');
      themeMeta.name = 'theme-color';
      document.head.appendChild(themeMeta);
    }
    themeMeta.content = '#FF6B00';

    let appleIcon = document.head.querySelector('link[rel="apple-touch-icon"]') as HTMLLinkElement | null;
    if (!appleIcon) {
      appleIcon = document.createElement('link');
      appleIcon.rel = 'apple-touch-icon';
      document.head.appendChild(appleIcon);
    }
    appleIcon.href = '/pwa/wa-icon-192.png';

    let robotsMeta = document.head.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = 'noindex, nofollow';

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw-whatsapp.js', { scope: '/whatsapp-app' }).catch(() => {});
    }

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const result = await installPrompt.userChoice;
    if (result.outcome === 'accepted') {
      setIsInstalled(true);
    }
    setInstallPrompt(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await login(email, password);
      if (!res.success) {
        setAuthError(res.error || 'Invalid credentials');
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Sign in failed');
    } finally {
      setAuthLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-[#F8FAFC] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#FF6B00] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[100dvh] bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl border border-slate-200 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.14)] p-7 space-y-6">
          <div className="text-center space-y-2">
            <img
              src="/pwa/wa-icon-192.png"
              alt="Aadvik Solutions WhatsApp"
              className="w-16 h-16 mx-auto rounded-2xl border border-slate-100 shadow-sm"
            />
            <h1 className="font-display text-xl font-extrabold text-slate-900">
              Aadvik Solutions <span className="text-[#FF6B00]">WhatsApp</span>
            </h1>
            <p className="text-xs text-slate-500">
              Live inbox for <strong>+91 75662 45566</strong>
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@aadvik.solutions"
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white text-sm font-bold disabled:opacity-60 transition-colors"
            >
              {authLoading ? 'Signing in...' : 'Open WhatsApp Inbox'}
            </button>
          </form>

          {installPrompt && !isInstalled && (
            <button
              type="button"
              onClick={handleInstall}
              className="w-full py-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-[#EA580C] border border-orange-200 text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Install App on Mobile</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#F8FAFC] flex flex-col">
      {/* Standalone Mobile App Top Bar (ZERO admin sidebar, ZERO website navbar) */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/pwa/wa-icon-192.png"
            alt="Aadvik Solutions"
            className="w-8 h-8 rounded-lg border border-slate-100 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-slate-900 leading-tight truncate">
              Aadvik Solutions WhatsApp
            </div>
            <div className="text-[10.5px] font-semibold text-emerald-600 flex items-center gap-1 truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>+91 75662 45566 • {user?.email || 'Admin'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {installPrompt && !isInstalled && (
            <button
              type="button"
              onClick={handleInstall}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF6B00] hover:bg-[#EA580C] text-white text-[11px] font-bold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => logout()}
            className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors"
            aria-label="Sign Out"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Only the Live WhatsApp Inbox Page */}
      <main className="flex-1 p-3 sm:p-5 max-w-6xl w-full mx-auto">
        <AdminOwnWhatsAppPage />
      </main>
    </div>
  );
};
