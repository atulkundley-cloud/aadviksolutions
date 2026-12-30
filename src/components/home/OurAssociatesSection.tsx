import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Handshake } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export const OurAssociatesSection: React.FC = () => {
  const { associates } = useSite();
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
  const prefersReducedMotion = useReducedMotion();

  if (!associates || associates.length === 0) return null;

  return (
    <section
      id="our-associates"
      ref={sectionRef}
      className="py-20 sm:py-24 relative bg-[#FAFAFA] border-t border-slate-200/80 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#EA580C] font-bold mb-3">
            <Handshake className="w-4 h-4" />
            <span>Strategic Ecosystem</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight font-display">
            Our <span className="text-[#FF6B00]">Associates</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Trusted creative, technology, and execution partners we collaborate with to deliver complete results.
          </p>
        </motion.div>

        {/* Associates Grid */}
        <div
          className={`grid grid-cols-1 gap-6 ${
            associates.length === 1
              ? 'max-w-md mx-auto'
              : associates.length === 2
              ? 'md:grid-cols-2 max-w-4xl mx-auto'
              : 'md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {associates.map((associate, idx) => (
            <motion.div
              key={associate.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="group bg-white rounded-3xl p-7 border border-slate-200/90 hover:border-[#FF6B00]/50 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.08)] hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Logo Box */}
                <div className="w-full h-24 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-center p-4 mb-6 overflow-hidden">
                  {associate.logo_url ? (
                    <img
                      src={associate.logo_url}
                      alt={associate.name}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <span className="font-display text-lg font-extrabold text-slate-400">
                      {associate.name}
                    </span>
                  )}
                </div>

                {/* Category Pill */}
                {associate.category && (
                  <span className="inline-block text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-orange-50 text-[#EA580C] border border-orange-200/80 mb-3">
                    {associate.category}
                  </span>
                )}

                {/* Name */}
                <h3 className="font-display text-xl font-extrabold text-slate-900 mb-2 group-hover:text-[#EA580C] transition-colors">
                  {associate.name}
                </h3>

                {/* Description */}
                {associate.description && (
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {associate.description}
                  </p>
                )}
              </div>

              {/* Optional Website Link */}
              {associate.website_url && (
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <a
                    href={associate.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 hover:text-[#EA580C] transition-colors"
                  >
                    <span>Visit Website</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#FF6B00]" />
                  </a>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
