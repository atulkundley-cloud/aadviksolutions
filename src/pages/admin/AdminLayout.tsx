import React, { useState } from 'react';
import { Outlet, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  Briefcase,
  Star,
  Settings,
  Mail,
  LogOut,
  ExternalLink,
  Shield,
  Menu,
  X,
  Database,
  MessageSquare,
  Bot,
  Globe,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';

export const AdminLayout: React.FC = () => {
  const { user, isAdmin, loading, logout, isConfigured } = useAuth();
  const { settings } = useSite();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070C18] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#FF6B00] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold tracking-wide text-slate-300">Authenticating admin credentials...</span>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    // Declarative redirect avoids render-phase navigate() blank screens
    return <Navigate to="/admin/login" replace />;
  }

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { label: 'Services', path: '/admin/services', icon: Layers },
    { label: 'Portfolio Projects', path: '/admin/projects', icon: Briefcase },
    { label: 'Testimonials', path: '/admin/testimonials', icon: Star },
    { label: 'Site Settings & SEO', path: '/admin/settings', icon: Settings },
    { label: 'Inquiries Inbox', path: '/admin/enquiries', icon: Mail },
  ];

  const platformNavItems = [
    { label: 'Own WhatsApp (+91 75662 45566)', path: '/admin/whatsapp-live', icon: MessageSquare },
    { label: 'Automation SaaS Admin', path: '/admin/automation', icon: Layers },
    { label: 'Aadvik AI Admin', path: '/admin/ai', icon: Bot },
    { label: 'Business Consulting Admin', path: '/admin/consulting', icon: TrendingUp },
    { label: 'Website Builder Admin', path: '/admin/website-builder', icon: Globe },
  ];

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="admin-dark min-h-screen bg-[#060A14] text-slate-100 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[#0A101F] border-b border-white/10 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <img src={settings.logo_url || '/logo.png'} alt="Logo" className="h-7 w-auto" />
          <span className="font-bold text-sm text-white">Aadvik Control</span>
        </div>
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-1.5 rounded-lg bg-white/5 text-slate-300"
        >
          {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed md:sticky top-0 left-0 bottom-0 z-40 w-64 bg-[#0A101F] border-r border-white/10 flex flex-col justify-between transition-transform duration-300 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Logo & Studio Header */}
          <div className="p-6 border-b border-white/10 flex items-center gap-3">
            <img
              src={settings.logo_url || '/logo.png'}
              alt={settings.company_name}
              className="h-9 w-auto object-contain"
            />
            <div>
              <h2 className="text-sm font-extrabold text-white leading-tight">Aadvik Studio</h2>
              <span className="text-[10px] text-[#FFA066] uppercase tracking-wider font-semibold">
                Admin Console
              </span>
            </div>
          </div>

          {/* Database Mode Status */}
          <div className="mx-4 my-3 p-2.5 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span className="text-slate-300 text-[11px] font-medium">
                {isConfigured ? 'Supabase Connected' : 'Local Sandbox Mode'}
              </span>
            </div>
            <span
              className={`w-2 h-2 rounded-full ${
                isConfigured ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
              }`}
              title={isConfigured ? 'Connected to live Supabase project' : 'Running in local sandbox mode'}
            />
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="pt-4 mt-3 border-t border-white/10 space-y-1">
              <p className="px-3.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Automation, AI &amp; Platforms
              </p>
              {platformNavItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                      active
                        ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>

        {/* User Info & Footer */}
        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="px-2">
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Logged In As</div>
            <div className="text-xs text-slate-300 font-medium truncate">{user?.email || 'Administrator'}</div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-slate-300 text-xs font-semibold border border-white/5 transition-colors"
            >
              <span>View Site</span>
              <ExternalLink className="w-3 h-3 text-[#FF6B00]" />
            </Link>

            <button
              onClick={handleLogout}
              className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 lg:p-10 overflow-y-auto max-w-7xl mx-auto w-full">
        <Outlet />
      </main>
    </div>
  );
};
