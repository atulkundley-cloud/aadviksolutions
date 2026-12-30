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
  SlidersHorizontal,
  Globe,
  TrendingUp,
  Search,
  Handshake,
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
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-slate-900">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#FF6B00] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold tracking-wide text-slate-600">Checking admin session...</span>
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
    { label: 'Our Associates', path: '/admin/associates', icon: Handshake },
    { label: 'Testimonials', path: '/admin/testimonials', icon: Star },
    { label: 'Google Reviews & AI', path: '/admin/google-reviews', icon: Star },
    { label: 'Site Settings & SEO', path: '/admin/settings', icon: Settings },
    { label: 'SEO & Search Console', path: '/admin/seo', icon: Search },
    { label: 'Inquiries Inbox', path: '/admin/enquiries', icon: Mail },
  ];

  const platformNavItems = [
    { label: 'Own WhatsApp (+91 75662 45566)', path: '/admin/whatsapp-live', icon: MessageSquare },
    { label: 'Automation SaaS Admin', path: '/admin/automation', icon: Layers },
    { label: 'Aadvik AI Admin', path: '/admin/ai', icon: SlidersHorizontal },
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
    <div className="admin-light min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-2.5">
          <img src={settings.logo_url || '/logo.png'} alt="Logo" className="h-7 w-auto" />
          <span className="font-bold text-sm text-slate-900">Aadvik Admin</span>
        </div>
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          aria-label="Toggle sidebar menu"
        >
          {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed md:sticky top-0 left-0 bottom-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-300 shadow-sm md:shadow-none ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="overflow-y-auto">
          {/* Brand Logo & Studio Header */}
          <div className="p-5 border-b border-slate-200 flex items-center gap-3">
            <img
              src={settings.logo_url || '/logo.png'}
              alt={settings.company_name}
              className="h-9 w-auto object-contain"
            />
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 leading-tight">Aadvik Studio</h2>
              <span className="text-[10px] text-[#EA580C] uppercase tracking-wider font-bold">
                Super Admin
              </span>
            </div>
          </div>

          {/* Database Mode Status */}
          <div className="mx-3.5 my-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span className="text-slate-700 text-[11px] font-semibold">
                {isConfigured ? 'Supabase Connected' : 'Local Sandbox Mode'}
              </span>
            </div>
            <span
              className={`w-2 h-2 rounded-full ${
                isConfigured ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
              }`}
              title={isConfigured ? 'Connected to live Supabase project' : 'Running in local sandbox mode'}
            />
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Website CMS
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                    active
                      ? 'bg-[#FF6B00] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="pt-4 mt-3 border-t border-slate-200 space-y-1">
              <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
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
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                      active
                        ? 'bg-[#FF6B00] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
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
        <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-3">
          <div className="px-1">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Logged In As</div>
            <div className="text-xs text-slate-800 font-semibold truncate">{user?.email || 'Administrator'}</div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
            >
              <span>View Site</span>
              <ExternalLink className="w-3 h-3 text-[#FF6B00]" />
            </Link>

            <button
              onClick={handleLogout}
              className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 overflow-y-auto max-w-7xl mx-auto w-full">
        <Outlet />
      </main>
    </div>
  );
};
