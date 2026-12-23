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
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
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

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/80 py-3 shadow-sm shadow-slate-900/5'
          : 'bg-white/80 backdrop-blur-sm border-b border-slate-100 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo - Pristine and clearly visible on bright background */}
        <Link to="/" className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-[#FF6B00] rounded-lg p-1">
          <img
            src={settings.logo_url || '/logo.png'}
            alt={settings.company_name}
            className="h-10 sm:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/logo.png';
            }}
          />
          <div className="hidden sm:block">
            <span className="text-lg font-bold tracking-tight text-slate-900 block leading-tight">
              Aadvik <span className="text-[#FF6B00]">Solutions</span>
            </span>
            <span className="text-[10px] uppercase tracking-widest text-slate-500 block font-medium">
              {settings.tagline || 'Infinite solutions. One vision.'}
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 bg-slate-100/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-slate-200/80 shadow-inner">
          {navLinks.map((link) => {
            const active = isActive(link.path);
            if (link.path === '/services') {
              return (
                <div key={link.path} className="relative group">
                  <Link
                    to={link.path}
                    className={`relative px-4 py-2 text-sm font-medium transition-all duration-200 rounded-full inline-flex items-center gap-1 ${
                      active
                        ? 'text-slate-900 bg-white shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    <span>{link.label}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                    {active && (
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#FF6B00] rounded-full" />
                    )}
                  </Link>
                  <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 focus-within:visible focus-within:opacity-100 transition-all duration-150 absolute left-0 top-full pt-2 z-50 w-64">
                    <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 space-y-0.5">
                      <Link
                        to="/services"
                        className="block px-3.5 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                      >
                        All Services
                      </Link>
                      <Link
                        to="/services/whatsapp-automation"
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-slate-900 hover:bg-orange-50 hover:text-[#EA580C]"
                      >
                        <MessageSquare className="w-4 h-4 text-[#FF6B00] shrink-0" />
                        <span>WhatsApp API &amp; Automation</span>
                      </Link>
                      <Link
                        to="/aadvik-automate"
                        className="block px-3.5 py-2.5 rounded-lg text-sm font-semibold text-[#EA580C] hover:bg-orange-50"
                      >
                        Aadvik Automate (Free Trial)
                      </Link>
                      <Link
                        to="/get-your-website"
                        className="block px-3.5 py-2.5 rounded-lg text-sm font-semibold text-slate-900 hover:bg-orange-50 hover:text-[#EA580C]"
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
                className={`relative px-4 py-2 text-sm font-medium transition-all duration-200 rounded-full ${
                  active
                    ? 'text-slate-900 bg-white shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#FF6B00] rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* CTA Buttons & Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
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
            className="p-2.5 rounded-full text-slate-600 hover:text-[#25D366] bg-slate-100 hover:bg-[#25D366]/10 border border-slate-200 hover:border-[#25D366]/30 transition-all duration-200"
            title="Chat on WhatsApp"
            aria-label="Chat on WhatsApp"
          >
            <MessageSquare className="w-4 h-4" />
          </a>

          <a
            href={`tel:${settings.primary_phone.replace(/\s+/g, '')}`}
            className="hidden lg:flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-900 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-[#FF6B00]" />
            <span>{settings.primary_phone}</span>
          </a>

          <Button to="/contact" size="sm" variant="primary" id="nav-start-project">
            Start Project
          </Button>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <Button to="/contact" size="sm" variant="primary" className="text-xs px-3 py-1.5">
            Start
          </Button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
            aria-label="Toggle navigation menu"
            id="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/98 backdrop-blur-xl border-b border-slate-200 px-6 py-6 animate-fade-in shadow-2xl">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <React.Fragment key={link.path}>
                  <Link
                    to={link.path}
                    className={`px-4 py-3 text-base font-medium rounded-xl transition-colors ${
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
                        to="/services/whatsapp-automation"
                        className={`ml-4 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors flex items-center gap-2 ${
                          location.pathname === '/services/whatsapp-automation'
                            ? 'bg-orange-50 text-[#EA580C]'
                            : 'text-slate-600 hover:text-[#EA580C] hover:bg-slate-50'
                        }`}
                      >
                        <MessageSquare className="w-4 h-4 text-[#FF6B00]" />
                        <span>WhatsApp API &amp; Automation</span>
                      </Link>
                      <Link
                        to="/aadvik-automate"
                        className={`ml-4 px-4 py-2 text-sm font-semibold rounded-xl transition-colors ${
                          location.pathname.startsWith('/aadvik-automate')
                            ? 'bg-orange-50 text-[#EA580C]'
                            : 'text-[#EA580C] hover:bg-slate-50'
                        }`}
                      >
                        Aadvik Automate (Free Trial)
                      </Link>
                      <Link
                        to="/get-your-website"
                        className={`ml-4 px-4 py-2 text-sm font-semibold rounded-xl transition-colors ${
                          location.pathname.startsWith('/get-your-website')
                            ? 'bg-orange-50 text-[#EA580C]'
                            : 'text-slate-700 hover:text-[#EA580C] hover:bg-slate-50'
                        }`}
                      >
                        Get Your Website
                      </Link>
                    </>
                  )}
                </React.Fragment>
              );
            })}

            <div className="pt-4 mt-2 border-t border-slate-200 flex flex-col gap-3">
              <a
                href={`tel:${settings.primary_phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-700 hover:text-slate-900 bg-slate-50 text-sm font-medium"
              >
                <Phone className="w-4 h-4 text-[#FF6B00]" />
                <span>{settings.primary_phone}</span>
              </a>

              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}?text=Hello%20Aadvik%20Solutions`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm font-semibold"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Connect via WhatsApp</span>
              </a>

              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-sm font-medium"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Go to Admin Panel</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
