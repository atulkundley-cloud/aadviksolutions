import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { IconRenderer } from '../ui/IconRenderer';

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
            return (
              <Link
                key={service.id}
                to={`/services#${service.slug}`}
                className="group relative rounded-2xl p-7 bg-white border border-slate-200/80 overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF6B00]/40 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] hover:shadow-[0_16px_36px_-6px_rgba(15,23,42,0.08)] flex flex-col justify-between"
              >
                {/* Background subtle hover glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-400/5 rounded-full blur-2xl group-hover:bg-orange-500/15 transition-all duration-500 pointer-events-none" />

                <div>
                  {/* Top Bar: Icon and Index */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-100 group-hover:border-[#FF6B00]/40 group-hover:bg-orange-100/60 flex items-center justify-center text-[#FF6B00] transition-colors duration-300">
                      <IconRenderer name={service.icon} className="w-6 h-6" />
                    </div>
                    <span className="font-mono text-xs text-slate-400 group-hover:text-[#EA580C] transition-colors font-semibold">
                      0{index + 1}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-[#EA580C] transition-colors flex items-center justify-between">
                    <span>{service.title}</span>
                    <ArrowUpRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 text-[#FF6B00]" />
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    {service.short_description}
                  </p>
                </div>

                {/* Features Pills */}
                {service.features && service.features.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {service.features.slice(0, 3).map((feat, fIdx) => (
                      <span
                        key={fIdx}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-slate-50 text-slate-700 border border-slate-200/60"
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
