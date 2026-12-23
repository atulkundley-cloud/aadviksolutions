import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, MessageSquare, ArrowRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { IconRenderer } from '../components/ui/IconRenderer';
import { Button } from '../components/ui/Button';

export const ServicesPage: React.FC = () => {
  const { services, settings } = useSite();
  const location = useLocation();

  useEffect(() => {
    document.title = `Expertise & Services — ${settings.company_name}`;

    // Handle hash scroll if navigated with #slug
    if (location.hash) {
      const element = document.getElementById(location.hash.substring(1));
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, [location, settings.company_name]);

  return (
    <div className="pt-32 pb-24 relative bg-[#FAFAFA] bg-grid-pattern">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-16">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#EA580C] font-bold mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
            <span>Full-Spectrum Solutions</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1] font-display mb-6">
            Everything your brand needs <br />
            <span className="gradient-text">to lead and scale.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            From technical WhatsApp automation and custom web platforms to multi-city billboard advertising and stadium-scale events, explore our 9 core disciplines.
          </p>
        </div>

        {/* Quick Jump Navigation Bar */}
        <div className="mb-16 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 min-w-max">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-bold px-2">Jump to:</span>
            {services.map((service, idx) => (
              <a
                key={service.id}
                href={`#${service.slug}`}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-950 border border-slate-200/60 transition-colors"
              >
                0{idx + 1}. {service.title}
              </a>
            ))}
          </div>
        </div>

        {/* Services Detailed List */}
        <div className="space-y-16">
          {services.map((service, index) => (
            <div
              key={service.id}
              id={service.slug}
              className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 hover:border-[#FF6B00]/40 transition-all duration-300 scroll-mt-28 relative overflow-hidden shadow-[0_10px_35px_-5px_rgba(15,23,42,0.06)]"
            >
              {/* Corner Ambient Glow */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-orange-400/5 rounded-full blur-3xl pointer-events-none" />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                {/* Left: Info & Deliverables */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-[#FF6B00]">
                      <IconRenderer name={service.icon} className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs font-mono text-[#EA580C] font-bold">
                        DISCIPLINE 0{index + 1}
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
                        {service.title}
                      </h2>
                    </div>
                  </div>

                  <p className="text-base sm:text-lg text-slate-800 font-semibold leading-relaxed">
                    {service.short_description}
                  </p>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {service.full_description}
                  </p>

                  {/* Features List */}
                  {service.features && service.features.length > 0 && (
                    <div className="pt-2">
                      <h3 className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-3">
                        Included Capabilities & Deliverables
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {service.features.map((feature, fIdx) => (
                          <div key={fIdx} className="flex items-start gap-2.5 text-xs text-slate-700">
                            <CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="pt-4 flex flex-wrap items-center gap-3">
                    {service.slug === 'whatsapp-api' && (
                      <Button
                        to="/services/whatsapp-automation"
                        size="sm"
                        variant="outline"
                      >
                        <span>Explore Dedicated Page</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    )}

                    <Button
                      to={`/contact?service=${encodeURIComponent(service.title)}`}
                      size="sm"
                      variant="primary"
                    >
                      <span>Inquire About This Service</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>

                    <a
                      href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}?text=Hello%20Aadvik%20Solutions,%20I'd%20like%20to%20discuss%20${encodeURIComponent(service.title)}.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-colors shadow-sm"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                      <span>WhatsApp Inquire</span>
                    </a>
                  </div>
                </div>

                {/* Right: Media Showcase */}
                <div className="lg:col-span-5">
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 group shadow-md">
                    <img
                      src={service.image_url}
                      alt={service.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <span className="text-[11px] font-bold text-slate-900 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                        {service.title}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Banner */}
        <div className="mt-20 p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-orange-50 via-white to-orange-50 border border-orange-200 text-center shadow-md">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3 font-display">
            Need a custom multi-channel strategy?
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto mb-6">
            We architect integrated packages combining branding, WhatsApp automation, website development, and performance advertising.
          </p>
          <Button to="/contact" size="md" variant="primary">
            Book Strategic Consultation
          </Button>
        </div>
      </div>
    </div>
  );
};
