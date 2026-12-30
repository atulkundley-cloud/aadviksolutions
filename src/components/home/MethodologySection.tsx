import React, { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MethodologySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
  const prefersReducedMotion = useReducedMotion();
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  const steps = [
    {
      number: '01',
      title: 'Discover',
      image: '/methodology/step-1.jpg',
      subtitle: 'Market & Brand Architecture',
      description:
        'We dissect your existing competitive landscape, user psychology, and market friction points to establish clear strategic foundations.',
      deliverables: ['Brand Audit', 'Competitor Landscape', 'Audience Personas'],
    },
    {
      number: '02',
      title: 'Strategize',
      image: '/methodology/step-2.jpg',
      subtitle: 'Creative Direction & Channel Roadmap',
      description:
        'We architect precise creative messaging, visual positioning, and omnichannel marketing funnels engineered for maximum ROI.',
      deliverables: ['Creative Blueprint', 'Channel Strategy', 'Conversion Funnel'],
    },
    {
      number: '03',
      title: 'Execute',
      image: '/methodology/step-3.jpg',
      subtitle: 'Flawless Production & Launch',
      description:
        'Tight feedback loops, relentless quality control, and rapid deployment across digital products, ad campaigns, and experiential setups.',
      deliverables: ['Production Assets', 'Live Campaign Launch', 'Quality Assurance'],
    },
    {
      number: '04',
      title: 'Scale',
      image: '/methodology/step-4.jpg',
      subtitle: 'Data-Backed Iteration & Growth',
      description:
        'We analyze real performance data, run rapid A/B creative iterations, and scale budgets into verified high-performing channels.',
      deliverables: ['Performance Audits', 'Conversion Optimization', 'Sustainable Scale'],
    },
  ];

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <section
      id="process"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setSpot((s) => ({ ...s, active: false }));
        setHoveredStep(null);
      }}
      className="py-20 sm:py-24 relative border-t border-amber-200/15 overflow-hidden"
      style={{
        background:
          'linear-gradient(155deg, #1A100A 0%, #26160D 52%, #150E0A 100%)',
      }}
    >
      {/* Interactive Mouse-Tracking Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: spot.active ? 1 : 0.75,
          background: `radial-gradient(560px circle at ${spot.x}% ${spot.y}%, rgba(255,107,0,0.22), rgba(245,158,11,0.10) 42%, transparent 72%)`,
        }}
      />

      {/* Subtle Architectural Grid Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(253,186,116,0.32) 1px, transparent 1px), linear-gradient(90deg, rgba(253,186,116,0.32) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      {/* Floating Ambient Gradient Orbs */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, 36, 0], y: [0, -24, 0], scale: [1, 1.08, 1] }
        }
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full blur-[110px] opacity-30"
        style={{ background: '#FF6B00' }}
      />
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : { x: [0, -32, 0], y: [0, 26, 0], scale: [1, 1.1, 1] }
        }
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-28 -right-24 w-[420px] h-[420px] rounded-full blur-[120px] opacity-25"
        style={{ background: '#D97706' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={isInView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#FF8A3D] font-bold mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00] animate-pulse" />
            <span>The Blueprint</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-display mb-4">
            Our 4-step <span className="text-[#FF6B00]">methodology.</span>
          </h2>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            We keep timelines short, feedback loops tight, and execution flawless. Just pure performance and measurable market leadership.
          </p>
        </motion.div>

        {/* Subtle Animated Connecting Progress Bar (Desktop) */}
        <div className="relative">
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
            animate={isInView ? { scaleX: 1 } : undefined}
            transition={{ duration: 1.0, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '0% 50%' }}
            className="hidden lg:block absolute top-[115px] left-12 right-12 h-[2px] bg-gradient-to-r from-[#FF6B00]/65 via-amber-400/55 to-[#FF6B00]/65 pointer-events-none z-0"
          />

          {/* 4-Step Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {steps.map((step, idx) => {
              const isActive = hoveredStep === idx;
              const isDimmed = hoveredStep !== null && !isActive;

              return (
                <motion.div
                  key={step.number}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 28, scale: 0.96 }
                  }
                  animate={
                    isInView
                      ? {
                          opacity: isDimmed ? 0.65 : 1,
                          y: isActive ? -8 : 0,
                          scale: isActive ? 1.02 : 1,
                        }
                      : undefined
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.15 }
                      : {
                          type: 'spring',
                          stiffness: 220,
                          damping: 22,
                          delay: hoveredStep === null ? idx * 0.09 : 0,
                        }
                  }
                  onMouseEnter={() => setHoveredStep(idx)}
                  onMouseLeave={() => setHoveredStep(null)}
                  className={`relative rounded-2xl overflow-hidden border backdrop-blur-md flex flex-col justify-between group transition-all duration-300 ${
                    isActive
                      ? 'bg-white/[0.11] border-[#FF6B00]/75 shadow-[0_24px_55px_-16px_rgba(255,107,0,0.38)]'
                      : 'bg-white/[0.06] border-white/15 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.5)]'
                  }`}
                >
                  <div>
                    {/* Step Image */}
                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900 border-b border-white/10">
                      <img
                        src={step.image}
                        alt={`${step.number} — ${step.title}`}
                        loading="lazy"
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>

                    {/* Step Content */}
                    <div className="p-6 pb-4">
                      <div className="mb-2">
                        <span className="text-2xl font-extrabold text-[#FF6B00] font-display">
                          {step.number}
                        </span>
                      </div>

                      {/* Title & Subtitle */}
                      <h3 className="text-xl font-bold text-white mb-1.5 group-hover:text-[#FF8A3D] transition-colors">
                        {step.title}
                      </h3>
                      <div className="text-xs font-semibold text-[#FF8A3D] mb-3">
                        {step.subtitle}
                      </div>

                      {/* Description */}
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>

                  {/* Deliverables */}
                  <div className="px-6 pb-6 pt-4 border-t border-white/10 space-y-1.5">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2">
                      Key Outputs
                    </div>
                    {step.deliverables.map((item, dIdx) => (
                      <div key={dIdx} className="flex items-center gap-2 text-xs text-slate-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Learn More Link */}
        <div className="mt-14 text-center">
          <Link
            to="/about"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-sm font-semibold text-white transition-all group backdrop-blur-md"
          >
            <span>Read full methodology and company blueprint</span>
            <ArrowRight className="w-4 h-4 text-[#FF6B00] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
};
