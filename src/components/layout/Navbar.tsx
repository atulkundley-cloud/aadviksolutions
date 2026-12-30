import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, MessageSquare, ShieldCheck, ChevronDown } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { settings } = useSite();
  const { isAdmin } = useAuth();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Expertise', path: '/services' },
    { label: 'Business Consulting', path: '/business-consulting' },
    { label: 'Portfolio', path: '/portfolio' },
    { label: 'Blueprint', path: '/about' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const isHome = location.pathname === '/';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isHome
          ? isScrolled
            ? 'bg-white/80 backdrop-blur-xl border-b border-slate-200/70 shadow-sm shadow-slate-900/5'
            : 'bg-white/60 backdrop-blur-xl border-b border-white/40'
          : isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-sm shadow-slate-900/5'
          : 'bg-white/90 backdrop-blur-md border-b border-slate-200/60'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
        {/* Left: Brand Logo + Name + Tagline */}
        <Link
          to="/"
          className="flex items-center gap-2.5 shrink-0 group focus:outline-none focus:ring-2 focus:ring-[#FF6B00] rounded-lg py-1"
        >
          <img
            src={settings.logo_url || '/logo.png'}
            alt={settings.company_name}
            className="h-9 sm:h-10 w-auto object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/logo.png';
            }}
          />
          <div className="hidden sm:flex flex-col justify-center whitespace-nowrap">
            <span className="text-[16px] font-extrabold tracking-tight text-slate-900 leading-none">
              Aadvik <span className="text-[#FF6B00]">Solutions</span>
            </span>
            <span className="text-[9px] uppercase tracking-[0.16em] text-slate-500 font-semibold mt-1 leading-none">
              {settings.tagline || 'INFINITE SOLUTIONS. ONE VISION.'}
            </span>
          </div>
        </Link>

        {/* Center: Single-line Horizontal Navigation */}
        <nav
          aria-label="Primary navigation"
          className={`hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-full border shrink-0 transition-colors duration-300 ${
            isHome && !isScrolled
              ? 'bg-white/50 border-white/60 backdrop-blur-md'
              : 'bg-slate-100/90 border-slate-200/80'
          }`}
        >
          {navLinks.map((link) => {
            const active = isActive(link.path);
            if (link.path === '/services') {
              return (
                <div key={link.path} className="relative group">
                  <Link
                    to={link.path}
                    className={`relative px-3.5 py-1.5 text-[13px] whitespace-nowrap transition-all duration-200 rounded-full inline-flex items-center gap-1 ${
                      active
                        ? 'text-slate-900 bg-white shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/70 font-medium'
                    }`}
                  >
                    <span>{link.label}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-70 transition-transform duration-200 group-hover:rotate-180" />
                    {active && (
                      <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-[#FF6B00] rounded-full" />
                    )}
                  </Link>
                  <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 focus-within:visible focus-within:opacity-100 focus-within:translate-y-0 transition-all duration-150 absolute left-0 top-full pt-2.5 z-50 w-64">
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 space-y-0.5">
                      <Link
                        to="/services"
                        className="block px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                      >
                        All Services
                      </Link>
                      <Link
                        to="/whatsapp-automation"
                        className="block px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-slate-900 hover:bg-orange-50 hover:text-[#EA580C]"
                      >
                        WhatsApp Automation
                      </Link>
                      <Link
                        to="/get-your-website"
                        className="block px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-slate-900 hover:bg-orange-50 hover:text-[#EA580C]"
                      >
                        Get Your Website
                      </Link>
                    </div>
                  </div>
                </div>
              );
            }
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`relative px-3.5 py-1.5 text-[13px] whitespace-nowrap transition-all duration-200 rounded-full ${
                  active
                    ? 'text-slate-900 bg-white shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/70 font-medium'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-[#FF6B00] rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Admin, Chat, Contact Number, Start Project */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0 whitespace-nowrap">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
              title="Admin Panel"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Admin</span>
            </Link>
          )}

          <a
            href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}?text=Hello%20Aadvik%20Solutions,%20I'd%20like%20to%20inquire%20about%20your%20services.`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-slate-600 hover:text-[#25D366] bg-slate-100 hover:bg-[#25D366]/10 border border-slate-200 hover:border-[#25D366]/30 transition-all duration-200 shrink-0"
            title="Chat on WhatsApp"
            aria-label="Chat on WhatsApp"
          >
            <MessageSquare className="w-4 h-4" />
          </a>

          <a
            href={`tel:${settings.whatsapp_number.replace(/\s+/g, '')}`}
            className="hidden xl:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 px-2.5 py-2 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
            <span>{settings.whatsapp_number}</span>
          </a>

          <Button to="/contact" size="sm" variant="primary" id="nav-start-project" className="whitespace-nowrap">
            Start Project
          </Button>
        </div>

        {/* Tablet & Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <a
            href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-slate-600 bg-slate-100 border border-slate-200"
            aria-label="Chat on WhatsApp"
          >
            <MessageSquare className="w-4 h-4" />
          </a>
          <Button to="/contact" size="sm" variant="primary" className="text-xs px-3 py-1.5 whitespace-nowrap">
            Start Project
          </Button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
            aria-label="Toggle navigation menu"
            id="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white/98 backdrop-blur-xl border-b border-slate-200 px-5 py-5 animate-fade-in shadow-2xl">
          <div className="flex flex-col gap-1.5">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <React.Fragment key={link.path}>
                  <Link
                    to={link.path}
                    className={`px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                      active
                        ? 'bg-orange-50 text-orange-900 border-l-4 border-[#FF6B00] font-semibold'
                        : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {link.label}
                  </Link>
                  {link.path === '/services' && (
                    <>
                      <Link
                        to="/whatsapp-automation"
                        className="ml-4 px-4 py-2 text-sm font-semibold rounded-xl text-slate-600 hover:text-[#EA580C] hover:bg-slate-50 block"
                      >
                        WhatsApp Automation
                      </Link>
                      <Link
                        to="/get-your-website"
                        className="ml-4 px-4 py-2 text-sm font-semibold rounded-xl text-slate-600 hover:text-[#EA580C] hover:bg-slate-50"
                      >
                        Get Your Website
                      </Link>
                    </>
                  )}
                </React.Fragment>
              );
            })}

            <div className="pt-4 mt-2 border-t border-slate-200 flex flex-col gap-2.5">
              <a
                href={`tel:${settings.whatsapp_number.replace(/\s+/g, '')}`}
                className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-slate-700 bg-slate-50 text-sm font-semibold"
              >
                <Phone className="w-4 h-4 text-[#FF6B00]" />
                <span>{settings.whatsapp_number}</span>
              </a>

              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm font-semibold"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Admin Panel</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
