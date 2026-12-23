import React, { useEffect } from 'react';
import { Target, Zap, Shield, Eye, MapPin, Phone, Mail, ArrowRight, MessageSquare, CheckCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { Button } from '../components/ui/Button';

export const AboutPage: React.FC = () => {
  const { settings } = useSite();

  useEffect(() => {
    document.title = `Blueprint & About — ${settings.company_name}`;
  }, [settings.company_name]);

  const corePillars = [
    {
      icon: Eye,
      title: 'Aesthetic Supremacy',
      description: 'In an oversaturated market, generic design is invisible. We sculpt visual systems, typography, and motion that arrest attention and establish immediate category dominance.',
    },
    {
      icon: Target,
      title: 'ROI-First Engineering',
      description: 'Creative work without commercial momentum is just vanity. Every campaign, web application, and WhatsApp API workflow is measured by cold, hard conversions and business growth.',
    },
    {
      icon: Zap,
      title: 'High-Velocity Execution',
      description: 'We keep timelines short, feedback loops tight, and execution flawless. No bureaucratic red tape; just direct access to senior creative strategists and technical architects.',
    },
    {
      icon: Shield,
      title: 'Radical Transparency',
      description: 'Verified analytics, honest creative feedback, and ethical client partnerships. We protect our clients’ ad spend as if it were our own.',
    },
  ];

  return (
    <div className="pt-32 pb-24 relative bg-[#FAFAFA] bg-grid-pattern">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Banner */}
        <div className="max-w-3xl mb-20">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#EA580C] font-bold mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
            <span>The Blueprint & Positioning</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1] font-display mb-6">
            Architecting brands that <br />
            <span className="gradient-text">dominate markets.</span>
          </h1>

          <p className="text-base sm:text-xl text-slate-600 leading-relaxed">
            Aadvik Solutions was founded on a singular premise: ambitious brands deserve a unified growth partner that bridges brand strategy, technology, digital marketing, and physical event spectacles under one roof.
          </p>
        </div>

        {/* Company Identity Overview Card */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 mb-24 relative overflow-hidden shadow-[0_10px_35px_-5px_rgba(15,23,42,0.05)]">
          <div className="absolute top-0 right-0 w-96 h-96 bg-orange-100/40 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="text-xs uppercase tracking-widest text-slate-500 font-bold">
                Company DNA
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 font-display">
                "{settings.tagline}"
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Headquartered in Raipur, Chhattisgarh, Aadvik Solutions works with high-growth companies, hospitality leaders, real estate conglomerates, automotive dealerships, and government cultural initiatives.
              </p>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Whether orchestrating the WhatsApp API architecture for multi-channel sales support or directing a 50,000-attendee stadium event with full outdoor hoarding presence, we apply rigorous standards of craftsmanship.
              </p>

              <div className="pt-4 flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
                <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-lg border border-slate-200">
                  <CheckCircle className="w-4 h-4 text-[#FF6B00]" />
                  <span>Central India Footprint</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-lg border border-slate-200">
                  <CheckCircle className="w-4 h-4 text-[#FF6B00]" />
                  <span>Official Meta WhatsApp Partner Tech</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-lg border border-slate-200">
                  <CheckCircle className="w-4 h-4 text-[#FF6B00]" />
                  <span>360° Creative, Tech & OOH</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                  <img
                    src={settings.logo_url || '/logo.png'}
                    alt="Aadvik Solutions"
                    className="h-12 w-auto"
                  />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Aadvik Solutions</h3>
                    <p className="text-xs text-[#EA580C] font-semibold">Raipur, Chhattisgarh</p>
                  </div>
                </div>

                <div className="space-y-3 text-xs text-slate-700">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                    <span>{settings.address}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#FF6B00] shrink-0" />
                    <span className="font-semibold">{settings.primary_phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#FF6B00] shrink-0" />
                    <span>{settings.email}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, '')}?text=Hello%20Aadvik%20Solutions`}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="primary"
                    size="sm"
                    className="w-full"
                  >
                    <MessageSquare className="w-4 h-4 mr-1.5" />
                    <span>Connect on WhatsApp</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Core Pillars */}
        <div className="mb-24">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-[#EA580C] font-bold block mb-2">
              Foundational Values
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-display">
              The four pillars of our work.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {corePillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-8 border border-slate-200/80 hover:border-[#FF6B00]/40 transition-all duration-300 flex gap-6 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] hover:shadow-xl"
                >
                  <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-[#FF6B00] shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{pillar.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{pillar.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* The 4-Step Methodology Full Deep Dive */}
        <div className="bg-white rounded-3xl p-8 sm:p-14 border border-slate-200/80 mb-20 shadow-[0_10px_35px_-5px_rgba(15,23,42,0.05)]">
          <div className="max-w-2xl mb-12">
            <span className="text-xs uppercase tracking-widest text-[#EA580C] font-bold block mb-2">
              Execution Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-display">
              Our 4-Step Proven Methodology
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="text-3xl font-extrabold text-[#FF6B00] font-display">01</span>
              <h3 className="text-lg font-bold text-slate-900">Discover</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                We conduct comprehensive audits of your current brand footprint, competitors, ICP pain points, and commercial bottlenecks.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="text-3xl font-extrabold text-[#FF6B00] font-display">02</span>
              <h3 className="text-lg font-bold text-slate-900">Strategize</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                We map the creative concepts, high-impact channel mix, customer touchpoints, and technical specifications into an actionable roadmap.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="text-3xl font-extrabold text-[#FF6B00] font-display">03</span>
              <h3 className="text-lg font-bold text-slate-900">Execute</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                High-velocity production across typography, code, ad creatives, billboard fabrication, and event staging with strict QA.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="text-3xl font-extrabold text-[#FF6B00] font-display">04</span>
              <h3 className="text-lg font-bold text-slate-900">Scale</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Live performance tracking, creative refresh cadence, CRM optimization, and scaling what works for compounded growth.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom CTA Banner */}
        <div className="text-center">
          <Button to="/contact" size="lg" variant="primary">
            <span>Collaborate With Our Team</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};
