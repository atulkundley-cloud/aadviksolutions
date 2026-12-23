import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { IconRenderer } from '../ui/IconRenderer';

const CARD_THEMES = [
  {
    bg: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 45%, #FED7AA 100%)',
    border: 'border-orange-200/90 hover:border-orange-400',
    iconColor: 'text-orange-600',
    numColor: 'text-orange-700/70',
    arrowColor: 'text-orange-600',
    pillBorder: 'border-orange-200/70',
  },
  {
    bg: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 45%, #BFDBFE 100%)',
    border: 'border-blue-200/90 hover:border-blue-400',
    iconColor: 'text-blue-600',
    numColor: 'text-blue-700/70',
    arrowColor: 'text-blue-600',
    pillBorder: 'border-blue-200/70',
  },
  {
    bg: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 45%, #A7F3D0 100%)',
    border: 'border-emerald-200/90 hover:border-emerald-400',
    iconColor: 'text-emerald-600',
    numColor: 'text-emerald-700/70',
    arrowColor: 'text-emerald-600',
    pillBorder: 'border-emerald-200/70',
  },
  {
    bg: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 45%, #DDD6FE 100%)',
    border: 'border-violet-200/90 hover:border-violet-400',
    iconColor: 'text-violet-600',
    numColor: 'text-violet-700/70',
    arrowColor: 'text-violet-600',
    pillBorder: 'border-violet-200/70',
  },
  {
    bg: 'linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 45%, #FECDD3 100%)',
    border: 'border-rose-200/90 hover:border-rose-400',
    iconColor: 'text-rose-600',
    numColor: 'text-rose-700/70',
    arrowColor: 'text-rose-600',
    pillBorder: 'border-rose-200/70',
  },
  {
    bg: 'linear-gradient(135deg, #ECFEFF 0%, #CFFAFE 45%, #A5F3FC 100%)',
    border: 'border-cyan-200/90 hover:border-cyan-400',
    iconColor: 'text-cyan-700',
    numColor: 'text-cyan-800/70',
    arrowColor: 'text-cyan-700',
    pillBorder: 'border-cyan-200/70',
  },
  {
    bg: 'linear-gradient(135deg, #FEFCE8 0%, #FEF08A 48%, #FDE68A 100%)',
    border: 'border-amber-200/90 hover:border-amber-400',
    iconColor: 'text-amber-700',
    numColor: 'text-amber-800/70',
    arrowColor: 'text-amber-700',
    pillBorder: 'border-amber-200/70',
  },
  {
    bg: 'linear-gradient(135deg, #F0FDFA 0%, #CCFBF1 45%, #99F6E4 100%)',
    border: 'border-teal-200/90 hover:border-teal-400',
    iconColor: 'text-teal-700',
    numColor: 'text-teal-800/70',
    arrowColor: 'text-teal-700',
    pillBorder: 'border-teal-200/70',
  },
  {
    bg: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 45%, #C7D2FE 100%)',
    border: 'border-indigo-200/90 hover:border-indigo-400',
    iconColor: 'text-indigo-600',
    numColor: 'text-indigo-700/70',
    arrowColor: 'text-indigo-600',
    pillBorder: 'border-indigo-200/70',
  },
];

export const ServicesBento: React.FC = () => {
  const { services } = useSite();

  return (
    <section id="services" className="py-24 relative bg-[#FAFAFA] border-t border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#EA580C] font-bold mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
              <span>Expertise & Capabilities</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight font-display">
              What we <span className="gradient-text">master.</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-600 max-w-md">
            We deliver end-to-end creative, technology, and advertising execution that scales market presence across digital and physical realms.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => {
            const theme = CARD_THEMES[index % CARD_THEMES.length];
            const duration = 8 + (index % 4) * 1.6;
            const delay = -(index * 1.2);
            return (
              <Link
                key={service.id}
                to={`/services#${service.slug}`}
                style={{
                  backgroundImage: theme.bg,
                  animationDuration: `${duration}s`,
                  animationDelay: `${delay}s`,
                }}
                className={`group relative rounded-2xl p-7 border overflow-hidden transition-all duration-300 hover:-translate-y-1.5 shadow-[0_6px_24px_-6px_rgba(15,23,42,0.08)] hover:shadow-[0_18px_38px_-8px_rgba(15,23,42,0.14)] flex flex-col justify-between animate-bento-gradient ${theme.border}`}
              >
                <div className="relative z-10">
                  {/* Top Bar: Icon and Index */}
                  <div className="flex items-center justify-between mb-6">
                    <div className={`w-12 h-12 rounded-xl bg-white/85 backdrop-blur-sm border border-white shadow-sm flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${theme.iconColor}`}>
                      <IconRenderer name={service.icon} className="w-6 h-6" />
                    </div>
                    <span className={`font-mono text-xs font-bold ${theme.numColor}`}>
                      0{index + 1}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-bold text-slate-950 mb-3 flex items-center justify-between">
                    <span>{service.title}</span>
                    <ArrowUpRight className={`w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shrink-0 ${theme.arrowColor}`} />
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-slate-800 leading-relaxed mb-6">
                    {service.short_description}
                  </p>
                </div>

                {/* Features Pills */}
                {service.features && service.features.length > 0 && (
                  <div className="relative z-10 pt-4 border-t border-slate-900/10 flex flex-wrap gap-1.5">
                    {service.features.slice(0, 3).map((feat, fIdx) => (
                      <span
                        key={fIdx}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-md bg-white/80 backdrop-blur-sm text-slate-900 border ${theme.pillBorder}`}
                      >
                        {feat}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 text-sm font-semibold text-slate-800 transition-all duration-200 shadow-sm hover:shadow"
          >
            <span>Explore All 9 Core Disciplines in Detail</span>
            <ArrowUpRight className="w-4 h-4 text-[#FF6B00]" />
          </Link>
        </div>
      </div>
    </section>
  );
};
