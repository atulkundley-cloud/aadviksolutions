import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, MessageSquare, Instagram, Facebook, Youtube, Linkedin, ArrowUpRight, Lock } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export const Footer: React.FC = () => {
  const { settings, services } = useSite();

  return (
    <footer className="relative bg-[#F8F9FA] text-slate-600 border-t border-slate-200 overflow-hidden">
      {/* Subtle top ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-gradient-to-b from-orange-400/10 to-transparent blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 mb-16">
          {/* Col 1: Brand Info (2 cols wide on desktop) */}
          <div className="lg:col-span-2 space-y-5">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <img
                src={settings.logo_url || '/logo.png'}
                alt={settings.company_name}
                className="h-12 w-auto object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/logo.png';
                }}
              />
              <div>
                <span className="text-xl font-extrabold tracking-tight text-slate-900 block">
                  Aadvik <span className="text-[#FF6B00]">Solutions</span>
                </span>
                <span className="text-xs uppercase tracking-widest text-slate-500 font-medium block">
                  {settings.tagline}
                </span>
              </div>
            </Link>

            <p className="text-sm leading-relaxed text-slate-600 max-w-sm">
              A premium advertising & branding studio based in Raipur. Designing unmistakable brands, architecting high-converting digital platforms, and executing market-dominating campaigns.
            </p>

            <div className="pt-2">
              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}?text=Hello%20Aadvik%20Solutions`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-all duration-200 shadow-sm"
              >
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <span>Instant WhatsApp Consultation</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Col 2: Core Expertise */}
          <div>
            <h4 className="text-xs uppercase tracking-widest font-bold text-slate-900 mb-5 border-l-2 border-[#FF6B00] pl-3">
              Expertise
            </h4>
            <ul className="space-y-2.5 text-sm">
              {services.slice(0, 8).map((service) => (
                <li key={service.id}>
                  <Link
                    to={service.slug === 'whatsapp-api' ? '/whatsapp-automation' : `/services/${service.slug}`}
                    className="hover:text-slate-950 transition-colors duration-200 flex items-center justify-between group"
                  >
                    <span>{service.title}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#FF6B00]" />
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/services" className="text-xs text-[#EA580C] hover:underline font-semibold mt-1 inline-block">
                  View All Services →
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Navigation */}
          <div>
            <h4 className="text-xs uppercase tracking-widest font-bold text-slate-900 mb-5 border-l-2 border-[#FF6B00] pl-3">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-slate-950 transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-slate-950 transition-colors">Blueprint & Methodology</Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-slate-950 transition-colors">Portfolio Legacy</Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-slate-950 transition-colors">Expertise</Link>
              </li>
              <li>
                <Link to="/whatsapp-automation" className="hover:text-slate-950 transition-colors font-semibold text-[#EA580C]">WhatsApp Automation</Link>
              </li>
              <li>
                <Link to="/get-your-website" className="hover:text-slate-950 transition-colors">Get Your Website</Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-slate-950 transition-colors">Insights &amp; Guides</Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-slate-950 transition-colors">FAQ</Link>
              </li>
              <li>
                <Link to="/my-account" className="hover:text-slate-950 transition-colors">My Account</Link>
              </li>
              <li>
                <Link to="/business-consulting" className="hover:text-slate-950 transition-colors">Business Consulting</Link>
              </li>
              <li>
                <Link to="/business-consulting/products" className="hover:text-slate-950 transition-colors">SaaS & Software Solutions</Link>
              </li>
              <li>
                <Link to="/business-consulting/login" className="hover:text-slate-950 transition-colors">Client Growth Portal</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-slate-950 transition-colors">Start Project / Contact</Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact HQ */}
          <div>
            <h4 className="text-xs uppercase tracking-widest font-bold text-slate-900 mb-5 border-l-2 border-[#FF6B00] pl-3">
              Connect HQ
            </h4>
            <div className="space-y-3.5 text-sm">
              <a
                href={`tel:${settings.primary_phone.replace(/\s+/g, '')}`}
                className="flex items-start gap-3 hover:text-slate-950 transition-colors group"
              >
                <Phone className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <span className="font-semibold text-slate-800">{settings.primary_phone}</span>
              </a>

              <a
                href={`mailto:${settings.email}`}
                className="flex items-start gap-3 hover:text-slate-950 transition-colors group break-all"
              >
                <Mail className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <span>{settings.email}</span>
              </a>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed text-slate-600">
                  {settings.address}
                </span>
              </div>

              {/* Social Channels */}
              <div className="flex items-center gap-2 pt-2">
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-pink-600 transition-colors shadow-sm"
                  aria-label="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-blue-600 transition-colors shadow-sm"
                  aria-label="Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-red-600 transition-colors shadow-sm"
                  aria-label="YouTube"
                >
                  <Youtube className="w-4 h-4" />
                </a>
                <a
                  href={settings.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-blue-700 transition-colors shadow-sm"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} {settings.company_name}. Engineered in Raipur, Chhattisgarh. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/privacy-policy" className="hover:text-slate-800 transition-colors">Privacy Policy</Link>
            <Link to="/terms-of-service" className="hover:text-slate-800 transition-colors">Terms</Link>
            <Link to="/data-deletion" className="hover:text-slate-800 transition-colors">Data Deletion</Link>
            <Link
              to="/admin"
              className="flex items-center gap-1.5 hover:text-slate-800 text-slate-500 transition-colors"
              title="Staff Admin Portal"
            >
              <Lock className="w-3 h-3" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
