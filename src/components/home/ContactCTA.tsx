import React from 'react';
import { MessageSquare, Phone, ArrowRight } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { Button } from '../ui/Button';

export const ContactCTA: React.FC = () => {
  const { settings } = useSite();

  return (
    <section className="py-20 relative bg-[#FAFAFA] border-t border-slate-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl p-8 sm:p-14 overflow-hidden border border-slate-200/90 bg-gradient-to-br from-white via-orange-50/40 to-slate-50 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.08)]">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-96 h-96 bg-orange-200/25 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/3 w-80 h-80 bg-slate-200/50 rounded-full blur-[90px] pointer-events-none" />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#EA580C] font-bold mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
              <span>Initiate Your Growth Engine</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight font-display mb-6">
              Let's engineer your brand's <span className="gradient-text">next breakthrough.</span>
            </h2>

            <p className="text-slate-600 text-sm sm:text-lg leading-relaxed mb-8 max-w-2xl">
              Whether you need official WhatsApp Business API integration, high-ROI performance marketing, a modern web app, or high-impact outdoor billboards in Raipur—we are ready.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Button to="/contact" size="lg" variant="primary" id="cta-start-project">
                <span>Start Project Today</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>

              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}?text=Hello%20Aadvik%20Solutions,%20I'd%20like%20to%20discuss%20a%20new%20project.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-sm font-bold transition-all duration-200 shadow-sm"
              >
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <span>Chat on WhatsApp</span>
              </a>

              <a
                href={`tel:${settings.primary_phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-sm font-semibold transition-all duration-200 shadow-sm"
              >
                <Phone className="w-4 h-4 text-[#FF6B00]" />
                <span>{settings.primary_phone}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
