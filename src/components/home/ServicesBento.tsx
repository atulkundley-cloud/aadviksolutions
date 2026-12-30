import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { IconRenderer } from '../ui/IconRenderer';

const CARD_THEMES = [
  {
    bg: 'linear-gradient(145deg, #FFF8F1 0%, #FFEDD5 55%, #FDE4C4 100%)',
    border: 'border-orange-200/90',
    accent: '#EA580C',
    chipBg: 'bg-orange-600/10 text-orange-800 border-orange-300/60',
    dot: 'bg-[#FF6B00]',
    ring: 'rgba(234, 88, 12, 0.14)',
  },
  {
    bg: 'linear-gradient(145deg, #F4F8FF 0%, #DBEAFE 55%, #C9DFFE 100%)',
    border: 'border-blue-200/90',
    accent: '#1D4ED8',
    chipBg: 'bg-blue-700/10 text-blue-900 border-blue-300/60',
    dot: 'bg-blue-600',
    ring: 'rgba(29, 78, 216, 0.13)',
  },
  {
    bg: 'linear-gradient(145deg, #F2FCF8 0%, #D1FAE5 55%, #B7F4D8 100%)',
    border: 'border-emerald-200/90',
    accent: '#047857',
    chipBg: 'bg-emerald-700/10 text-emerald-900 border-emerald-300/60',
    dot: 'bg-emerald-600',
    ring: 'rgba(4, 120, 87, 0.13)',
  },
  {
    bg: 'linear-gradient(145deg, #F8F6FF 0%, #EDE9FE 55%, #DFD8FD 100%)',
    border: 'border-violet-200/90',
    accent: '#6D28D9',
    chipBg: 'bg-violet-700/10 text-violet-900 border-violet-300/60',
    dot: 'bg-violet-600',
    ring: 'rgba(109, 40, 217, 0.13)',
  },
  {
    bg: 'linear-gradient(145deg, #FFF5F6 0%, #FFE4E6 55%, #FCD3D8 100%)',
    border: 'border-rose-200/90',
    accent: '#BE123C',
    chipBg: 'bg-rose-700/10 text-rose-900 border-rose-300/60',
    dot: 'bg-rose-600',
    ring: 'rgba(190, 18, 60, 0.13)',
  },
  {
    bg: 'linear-gradient(145deg, #F1FCFE 0%, #CFFAFE 55%, #B4F4FC 100%)',
    border: 'border-cyan-200/90',
    accent: '#0E7490',
    chipBg: 'bg-cyan-700/10 text-cyan-950 border-cyan-300/60',
    dot: 'bg-cyan-600',
    ring: 'rgba(14, 116, 144, 0.13)',
  },
  {
    bg: 'linear-gradient(145deg, #FEFDF3 0%, #FEF3C7 55%, #FDE68A 100%)',
    border: 'border-amber-200/90',
    accent: '#B45309',
    chipBg: 'bg-amber-700/10 text-amber-950 border-amber-300/60',
    dot: 'bg-amber-600',
    ring: 'rgba(180, 83, 9, 0.13)',
  },
  {
    bg: 'linear-gradient(145deg, #F2FDFB 0%, #CCFBF1 55%, #AEF5E6 100%)',
    border: 'border-teal-200/90',
    accent: '#0F766E',
    chipBg: 'bg-teal-700/10 text-teal-950 border-teal-300/60',
    dot: 'bg-teal-600',
    ring: 'rgba(15, 118, 110, 0.13)',
  },
  {
    bg: 'linear-gradient(145deg, #F4F6FF 0%, #E0E7FF 55%, #CFD9FD 100%)',
    border: 'border-indigo-200/90',
    accent: '#4338CA',
    chipBg: 'bg-indigo-700/10 text-indigo-950 border-indigo-300/60',
    dot: 'bg-indigo-600',
    ring: 'rgba(67, 56, 202, 0.13)',
  },
];

function circularOffset(index: number, active: number, total: number) {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export const ServicesBento: React.FC = () => {
  const { services } = useSite();
  const total = services.length || 1;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
  const prefersReducedMotion = useReducedMotion();

  const next = useCallback(() => {
    setActive((prev) => (prev + 1) % total);
  }, [total]);

  const prev = useCallback(() => {
    setActive((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Auto-cycle spotlight (pauses on user interaction or reduced motion)
  useEffect(() => {
    if (paused || prefersReducedMotion || total <= 1) return;
    const id = window.setInterval(next, 4200);
    return () => window.clearInterval(id);
  }, [paused, prefersReducedMotion, next, total]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPaused(true);
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPaused(true);
      prev();
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 7, y: px * 9 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <section
      id="services"
      ref={sectionRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        resetTilt();
      }}
      className="py-20 sm:py-24 relative bg-[#FAFAFA] border-t border-slate-200/70 overflow-hidden focus:outline-none"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#EA580C] font-bold mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
            <span>Expertise &amp; Capabilities</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-950 tracking-tight font-display">
            What We Do
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
            Everything your business needs to build, grow and scale.
          </p>
        </div>

        {/* Interactive Animated Card Deck Stage */}
        <div
          className="relative h-[430px] sm:h-[450px] flex items-center justify-center"
          style={{ perspective: '1400px' }}
        >
          {services.map((service, index) => {
            const offset = circularOffset(index, active, total);
            const abs = Math.abs(offset);
            const isFront = offset === 0;
            const visibleInDeck = abs <= 3;
            const theme = CARD_THEMES[index % CARD_THEMES.length];

            // Layered playing-card fan geometry
            const xDesktop = offset * 170;
            const rotateZ = offset * 6.2;
            const scale = isFront ? 1 : abs === 1 ? 0.9 : abs === 2 ? 0.81 : 0.72;
            const yShift = isFront ? 0 : abs * 14;
            const opacity = !isInView ? 0 : isFront ? 1 : abs === 1 ? 0.92 : abs === 2 ? 0.68 : 0.35;
            const zIndex = total - abs;
            const targetHref = service.slug === 'whatsapp-api' ? '/whatsapp-automation' : `/services/${service.slug}`;

            if (!visibleInDeck) return null;

            return (
              <motion.div
                key={service.id}
                initial={prefersReducedMotion ? false : { opacity: 0, x: 0, y: 40, scale: 0.84, rotate: 0 }}
                animate={{
                  opacity,
                  x: xDesktop,
                  y: yShift,
                  scale,
                  rotate: rotateZ,
                  rotateX: isFront ? tilt.x : 0,
                  rotateY: isFront ? tilt.y : 0,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 220,
                  damping: 26,
                  mass: 0.9,
                  delay: !isInView ? index * 0.04 : 0,
                }}
                drag={isFront ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -55 || info.velocity.x < -300) {
                    setPaused(true);
                    next();
                  } else if (info.offset.x > 55 || info.velocity.x > 300) {
                    setPaused(true);
                    prev();
                  }
                }}
                onMouseMove={isFront ? handleMouseMove : undefined}
                onMouseLeave={isFront ? resetTilt : undefined}
                onClick={() => {
                  if (!isFront) {
                    setPaused(true);
                    setActive(index);
                  }
                }}
                style={{
                  zIndex,
                  transformStyle: 'preserve-3d',
                  willChange: 'transform, opacity',
                }}
                className={`absolute w-[86vw] max-w-[360px] sm:max-w-[385px] h-[390px] sm:h-[410px] ${
                  isFront ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                }`}
              >
                <div
                  style={{ backgroundColor: '#0F172A' }}
                  className={`relative h-full w-full rounded-[22px] p-7 sm:p-8 border flex flex-col justify-between overflow-hidden transition-shadow duration-300 ${theme.border} ${
                    isFront
                      ? 'shadow-[0_26px_55px_-14px_rgba(15,23,42,0.32)]'
                      : 'shadow-[0_14px_30px_-10px_rgba(15,23,42,0.20)]'
                  }`}
                >
                  {/* Same discipline image as /services ("9 Core Disciplines") */}
                  {service.image_url && (
                    <img
                      src={service.image_url}
                      alt={service.title}
                      loading="lazy"
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700"
                    />
                  )}
                  {/* Adaptive dark gradient overlay so text stays crystal clear over every image */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(9,13,24,0.42) 0%, rgba(9,13,24,0.62) 45%, rgba(9,13,24,0.92) 100%)',
                    }}
                  />
                  {/* Subtle glass top edge highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/40"
                  />

                  <div className="relative z-10">
                    {/* Top Row: Number & Icon */}
                    <div className="flex items-center justify-between mb-6">
                      <div
                        className="w-12 h-12 rounded-2xl bg-white/95 border border-white shadow-md flex items-center justify-center"
                        style={{ color: theme.accent }}
                      >
                        <IconRenderer name={service.icon} className="w-6 h-6" />
                      </div>
                      <span
                        className="font-mono text-xs font-extrabold tracking-widest px-2.5 py-1 rounded-full bg-white/90 border border-white shadow-sm"
                        style={{ color: theme.accent }}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    {/* Title */}
                    <h3
                      className="font-display text-2xl sm:text-[26px] font-extrabold text-white leading-tight mb-3"
                      style={{ textShadow: '0 2px 14px rgba(0,0,0,0.45)' }}
                    >
                      {service.title}
                    </h3>

                    {/* Description */}
                    <p
                      className="text-sm text-slate-100 leading-relaxed"
                      style={{ textShadow: '0 1px 8px rgba(0,0,0,0.45)' }}
                    >
                      {service.short_description}
                    </p>
                  </div>

                  {/* Feature Tags + CTA */}
                  <div className="relative z-10 space-y-4">
                    {service.features && service.features.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {service.features.slice(0, 3).map((feat, fIdx) => (
                          <span
                            key={fIdx}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-md border border-white/25 text-white"
                          >
                            {feat}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-3 border-t border-white/20 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                        {isFront ? 'Drag or click arrows' : 'Click to focus'}
                      </span>
                      {isFront && (
                        <Link
                          to={targetHref}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-xs font-bold text-white hover:text-[#FF6B00] transition-colors"
                        >
                          Explore <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Deck Controls: Prev / Dots / Next / Autoplay Toggle */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => {
              setPaused(true);
              prev();
            }}
            aria-label="Previous service"
            className="w-10 h-10 rounded-full bg-white hover:bg-orange-50 border border-slate-200 hover:border-[#FF6B00] text-slate-800 hover:text-[#EA580C] flex items-center justify-center shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Services">
            {services.map((s, idx) => {
              const isAct = idx === active;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  aria-label={`Show ${s.title}`}
                  onClick={() => {
                    setPaused(true);
                    setActive(idx);
                  }}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    isAct ? 'w-7 bg-[#FF6B00]' : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setPaused(true);
              next();
            }}
            aria-label="Next service"
            className="w-10 h-10 rounded-full bg-white hover:bg-orange-50 border border-slate-200 hover:border-[#FF6B00] text-slate-800 hover:text-[#EA580C] flex items-center justify-center shadow-sm transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume auto cycle' : 'Pause auto cycle'}
            className="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-slate-950 flex items-center justify-center shadow-sm transition-colors"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Bottom CTA */}
        <div className="mt-10 text-center">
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
