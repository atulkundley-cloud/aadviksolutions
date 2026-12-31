import React from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  MessageSquare,
  Instagram,
  Facebook,
  Youtube,
  Linkedin,
  ArrowUpRight,
  Lock,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export const Footer: React.FC = () => {
  const { settings, services } = useSite();

  return (
    <footer className="relative bg-[#F8F9FA] text-slate-600 border-t border-slate-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-7 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6 mb-10 items-start">
          {/* Col 1: Brand Info (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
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
                <span className="text-lg font-extrabold tracking-tight text-slate-900 block leading-none">
                  Aadvik <span className="text-[#FF6B00]">Solutions</span>
                </span>
                <span className="text-[10px] uppercase tracking-[0.16em] text-slate-500 font-semibold block mt-1">
                  {settings.tagline}
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600 max-w-xs">
              Advertising, branding, technology, and growth studio based in Raipur, Chhattisgarh.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}?text=Hello%20Aadvik%20Solutions`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                <span>WhatsApp Us</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>

              <div className="flex items-center gap-1.5">
                {[
                  { url: settings.instagram_url, label: 'Instagram', icon: Instagram, hover: 'hover:text-pink-600' },
                  { url: settings.facebook_url, label: 'Facebook', icon: Facebook, hover: 'hover:text-blue-600' },
                  { url: settings.youtube_url, label: 'YouTube', icon: Youtube, hover: 'hover:text-red-600' },
                  { url: settings.linkedin_url, label: 'LinkedIn', icon: Linkedin, hover: 'hover:text-blue-700' },
                ].map(({ url, label, icon: Icon, hover }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 ${hover} transition-colors`}
                    aria-label={label}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Col 2: Services (2 cols) */}
          <div className="lg:col-span-2">
            <h4 className="text-[11px] uppercase tracking-[0.18em] font-bold text-slate-900 mb-3.5 border-l-2 border-[#FF6B00] pl-2.5">
              Expertise
            </h4>
            <ul className="space-y-2 text-[13px]">
              {services.slice(0, 5).map((service) => (
                <li key={service.id}>
                  <Link
                    to={service.slug === 'whatsapp-api' ? '/whatsapp-automation' : `/services/${service.slug}`}
                    className="hover:text-slate-950 transition-colors inline-block truncate max-w-full"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/services" className="text-xs text-[#EA580C] hover:underline font-semibold inline-block pt-0.5">
                  All Services →
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Quick Links (2 cols) */}
          <div className="lg:col-span-2">
            <h4 className="text-[11px] uppercase tracking-[0.18em] font-bold text-slate-900 mb-3.5 border-l-2 border-[#FF6B00] pl-2.5">
              Company
            </h4>
            <ul className="space-y-2 text-[13px]">
              <li><Link to="/" className="hover:text-slate-950 transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-slate-950 transition-colors">Blueprint</Link></li>
              <li><Link to="/portfolio" className="hover:text-slate-950 transition-colors">Portfolio</Link></li>
              <li><Link to="/blog" className="hover:text-slate-950 transition-colors">Blog &amp; Guides</Link></li>
              <li><Link to="/faq" className="hover:text-slate-950 transition-colors">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-slate-950 transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Col 4: Connect HQ (4 cols — wide enough so email stays on 1 clean line) */}
          <div className="lg:col-span-4">
            <h4 className="text-[11px] uppercase tracking-[0.18em] font-bold text-slate-900 mb-3.5 border-l-2 border-[#FF6B00] pl-2.5">
              Connect HQ
            </h4>
            <div className="space-y-2.5 text-[13px]">
              <a
                href={`tel:${settings.primary_phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2.5 hover:text-slate-950 transition-colors"
              >
                <Phone className="w-4 h-4 text-[#FF6B00] shrink-0" />
                <span className="font-semibold text-slate-800 whitespace-nowrap">
                  {settings.primary_phone}
                </span>
              </a>

              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-2.5 hover:text-slate-950 transition-colors"
              >
                <Mail className="w-4 h-4 text-[#FF6B00] shrink-0" />
                <span className="whitespace-nowrap text-[12.5px] sm:text-[13px]">
                  {settings.email}
                </span>
              </a>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed text-slate-600">
                  {settings.address}
                </span>
              </div>

              <div className="pt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] font-semibold">
                <Link to="/whatsapp-automation" className="text-[#EA580C] hover:underline">
                  WhatsApp API
                </Link>
                <Link to="/get-your-website" className="text-slate-700 hover:text-[#EA580C]">
                  Get Your Website
                </Link>
                <Link to="/business-consulting" className="text-slate-700 hover:text-[#EA580C]">
                  Consulting
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11.5px] text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} {settings.company_name}. Raipur, Chhattisgarh. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <Link to="/privacy-policy" className="hover:text-slate-800 transition-colors">Privacy</Link>
            <Link to="/terms-of-service" className="hover:text-slate-800 transition-colors">Terms</Link>
            <Link to="/data-deletion" className="hover:text-slate-800 transition-colors">Data Deletion</Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 hover:text-slate-800 text-slate-500 transition-colors"
              title="Staff Admin Portal"
            >
              <Lock className="w-3 h-3" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
