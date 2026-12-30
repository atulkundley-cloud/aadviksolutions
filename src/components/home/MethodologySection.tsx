import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

export const MethodologySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
  const prefersReducedMotion = useReducedMotion();
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const pointer = useRef({
    x: -999,
    y: -999,
    active: false,
    sparks: [] as Spark[],
    lastX: -999,
    lastY: -999,
  });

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

  // Interactive Canvas: Warm Magnetic Constellation + Luminous Spark Trail
  useEffect(() => {
    if (prefersReducedMotion) return;
    const isTouch = window.matchMedia('(hover: none) or (pointer: coarse)').matches;
    if (isTouch) return;

    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const colors = ['255,107,0', '251,191,36', '253,186,116', '245,158,11'];

    const resize = () => {
      const rect = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    const spacing = 54;

    const tick = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const p = pointer.current;

      ctx.clearRect(0, 0, w, h);

      // Soft warm glow halo directly under pointer
      if (p.active) {
        const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 240);
        halo.addColorStop(0, 'rgba(255,107,0,0.20)');
        halo.addColorStop(0.45, 'rgba(245,158,11,0.09)');
        halo.addColorStop(1, 'rgba(255,107,0,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);
      }

      // Luminous magnetic dot-grid + delicate connector lines near cursor
      const maxDist = 175;
      for (let gx = spacing / 2; gx < w; gx += spacing) {
        for (let gy = spacing / 2; gy < h; gy += spacing) {
          let drawX = gx;
          let drawY = gy;
          let dotAlpha = 0.16;
          let dotRadius = 1.25;

          if (p.active) {
            const dx = p.x - gx;
            const dy = p.y - gy;
            const dist = Math.hypot(dx, dy);

            if (dist < maxDist && dist > 0.001) {
              const strength = 1 - dist / maxDist;
              // Gentle magnetic pull toward pointer
              drawX += (dx / dist) * strength * 10;
              drawY += (dy / dist) * strength * 10;
              dotAlpha = 0.18 + strength * 0.72;
              dotRadius = 1.3 + strength * 2.1;

              // Subtle golden connecting line to cursor
              ctx.strokeStyle = `rgba(253,186,116,${(strength * 0.28).toFixed(3)})`;
              ctx.lineWidth = strength * 1.1;
              ctx.beginPath();
              ctx.moveTo(drawX, drawY);
              ctx.lineTo(p.x, p.y);
              ctx.stroke();
            }
          }

          ctx.fillStyle =
            dotAlpha > 0.35
              ? `rgba(255,165,70,${dotAlpha.toFixed(3)})`
              : `rgba(253,186,116,${dotAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, dotRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Floating spark particles emitted along mouse movement
      for (let i = p.sparks.length - 1; i >= 0; i--) {
        const s = p.sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.96;
        s.vy *= 0.96;
        s.life -= 1;

        if (s.life <= 0) {
          p.sparks.splice(i, 1);
          continue;
        }

        const alpha = (s.life / s.maxLife) * 0.85;
        ctx.fillStyle = `rgba(${s.color},${alpha.toFixed(3)})`;
        ctx.shadowColor = `rgba(${s.color},0.7)`;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.4 + 0.6 * (s.life / s.maxLife)), 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const p = pointer.current;

    const speed = p.active ? Math.hypot(x - p.lastX, y - p.lastY) : 0;
    p.x = x;
    p.y = y;
    p.lastX = x;
    p.lastY = y;
    p.active = true;

    if (speed > 2) {
      const colors = ['255,107,0', '251,191,36', '253,186,116', '245,158,11'];
      const count = Math.min(3, Math.floor(speed / 10) + 1);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const mag = 0.4 + Math.random() * 1.4;
        const maxLife = 26 + Math.floor(Math.random() * 24);
        p.sparks.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - 0.4,
          size: 1.5 + Math.random() * 2.5,
          life: maxLife,
          maxLife,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
      if (p.sparks.length > 85) {
        p.sparks.splice(0, p.sparks.length - 85);
      }
    }
  };

  return (
    <section
      id="process"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        pointer.current.active = false;
        setHoveredStep(null);
      }}
      className="py-20 sm:py-24 relative border-t border-amber-200/15 overflow-hidden"
      style={{
        background:
          'linear-gradient(155deg, #1A100A 0%, #26160D 52%, #150E0A 100%)',
      }}
    >
      {/* Interactive Magnetic Constellation & Spark Trail Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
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
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full blur-[110px] opacity-25"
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
        className="pointer-events-none absolute -bottom-28 -right-24 w-[420px] h-[420px] rounded-full blur-[120px] opacity-20"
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
