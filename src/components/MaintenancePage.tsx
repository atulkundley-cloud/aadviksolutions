import React from 'react';
import { Phone, Mail, MessageSquare, Wrench } from 'lucide-react';

export const MaintenancePage: React.FC = () => {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-6 relative overflow-hidden text-white"
      style={{
        background:
          'radial-gradient(circle at 75% 25%, rgba(255,107,0,0.22) 0%, rgba(22,139,255,0.10) 35%, rgba(9,13,26,0) 70%), linear-gradient(145deg, #090D1A 0%, #0F172A 55%, #111827 100%)',
      }}
    >
      {/* Subtle Grid Pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(148,163,184,0.45) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative z-10 max-w-xl w-full text-center bg-white/[0.06] backdrop-blur-xl border border-white/15 rounded-3xl p-8 sm:p-12 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.65)] space-y-6">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <img
            src="/logo.png"
            alt="Aadvik Solutions"
            className="h-14 sm:h-16 w-auto object-contain"
          />
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF6B00]/15 border border-[#FF6B00]/40 text-[#FF8A3D] text-[11px] font-bold uppercase tracking-[0.2em]">
            <Wrench className="w-3.5 h-3.5" />
            <span>Scheduled Maintenance</span>
          </span>
        </div>

        {/* Heading */}
        <div className="space-y-3">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            We&apos;re upgrading our <span className="text-[#FF6B00]">experience.</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Our website is currently undergoing a quick upgrade to serve you faster and better. We&apos;ll be back online shortly — meanwhile, feel free to reach us directly!
          </p>
        </div>

        {/* Direct Contact Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <a
            href="https://wa.me/917566245566?text=Hello%20Aadvik%20Solutions,%20I%20wanted%20to%20enquire%20about%20your%20services."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1fb85a] text-white text-sm font-bold transition-colors shadow-lg"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat on WhatsApp</span>
          </a>

          <a
            href="tel:+917566245566"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-semibold transition-colors"
          >
            <Phone className="w-4 h-4 text-[#FF8A3D]" />
            <span>+91 75662 45566</span>
          </a>
        </div>

        {/* Email & Location */}
        <div className="pt-5 border-t border-white/10 flex flex-col items-center gap-1.5 text-xs text-slate-400">
          <a
            href="mailto:aadviksolutionsraipur@gmail.com"
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-[#FF8A3D]" />
            <span>aadviksolutionsraipur@gmail.com</span>
          </a>
          <span>Professor Colony, Patel Para, Raipur, Chhattisgarh</span>
        </div>
      </div>
    </div>
  );
};
