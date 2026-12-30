import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { Button } from '../ui/Button';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: 'orange' | 'blue' | 'amber';
}

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

export const HeroSection: React.FC = () => {
  const { settings } = useSite();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const pointer = useRef({
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    lastX: 0,
    lastY: 0,
    active: false,
    intensity: 0,
    rafId: 0,
    particles: [] as Particle[],
    trail: [] as TrailPoint[],
  });

  // Accessibility & touch capability detection
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const touchQuery = window.matchMedia('(hover: none) or (pointer: coarse)');
    setPrefersReducedMotion(motionQuery.matches);
    setIsTouchDevice(touchQuery.matches);

    const onMotion = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    const onTouch = (e: MediaQueryListEvent) => setIsTouchDevice(e.matches);
    motionQuery.addEventListener('change', onMotion);
    touchQuery.addEventListener('change', onTouch);
    return () => {
      motionQuery.removeEventListener('change', onMotion);
      touchQuery.removeEventListener('change', onTouch);
    };
  }, []);

  // High-performance GPU Canvas digital light-trail & particle animation loop
  useEffect(() => {
    if (prefersReducedMotion || isTouchDevice) return;
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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

    const colorFor = (hue: Particle['hue'], alpha: number) => {
      if (hue === 'blue') return `rgba(22, 139, 255, ${alpha})`;
      if (hue === 'amber') return `rgba(253, 186, 116, ${alpha})`;
      return `rgba(255, 107, 0, ${alpha})`;
    };

    const tick = () => {
      const p = pointer.current;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      // Smooth LERP interpolation for silky cursor follow
      p.currentX += (p.targetX - p.currentX) * 0.14;
      p.currentY += (p.targetY - p.currentY) * 0.14;

      const dx = p.currentX - p.lastX;
      const dy = p.currentY - p.lastY;
      const speed = Math.hypot(dx, dy);
      p.lastX = p.currentX;
      p.lastY = p.currentY;

      // Fade intensity smoothly when idle or outside hero
      const targetIntensity = p.active ? Math.min(1, 0.25 + speed * 0.04) : 0;
      p.intensity += (targetIntensity - p.intensity) * 0.08;

      // Update localized CSS radial spotlight mask
      if (glowRef.current) {
        glowRef.current.style.opacity = p.intensity.toFixed(3);
        glowRef.current.style.transform = `translate3d(${(p.currentX - 240).toFixed(1)}px, ${(p.currentY - 240).toFixed(1)}px, 0)`;
      }

      // Emit flowing trail points & luminous digital particles while moving
      if (p.active && speed > 0.8) {
        p.trail.push({ x: p.currentX, y: p.currentY, life: 1 });
        if (p.trail.length > 26) p.trail.shift();

        const count = Math.min(3, Math.floor(speed / 6) + 1);
        for (let i = 0; i < count; i++) {
          const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.4;
          const mag = 0.6 + Math.random() * 2.1;
          const hues: Particle['hue'][] = ['orange', 'blue', 'amber'];
          p.particles.push({
            x: p.currentX + (Math.random() - 0.5) * 16,
            y: p.currentY + (Math.random() - 0.5) * 16,
            vx: -Math.cos(angle) * mag * 0.55 + (Math.random() - 0.5) * 0.8,
            vy: -Math.sin(angle) * mag * 0.55 + (Math.random() - 0.5) * 0.8,
            life: 1,
            maxLife: 28 + Math.random() * 28,
            size: 1.4 + Math.random() * 2.8,
            hue: hues[Math.floor(Math.random() * hues.length)],
          });
        }
        if (p.particles.length > 90) p.particles.splice(0, p.particles.length - 90);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'screen';

      // Draw organic flowing digital energy ribbon
      if (p.trail.length > 2) {
        for (let i = 1; i < p.trail.length; i++) {
          const prev = p.trail[i - 1];
          const curr = p.trail[i];
          const t = i / p.trail.length;
          const alpha = curr.life * t * 0.52;
          if (alpha <= 0.01) continue;

          const grad = ctx.createLinearGradient(prev.x, prev.y, curr.x, curr.y);
          grad.addColorStop(0, `rgba(22, 139, 255, ${(alpha * 0.85).toFixed(3)})`);
          grad.addColorStop(1, `rgba(255, 107, 0, ${alpha.toFixed(3)})`);

          ctx.strokeStyle = grad;
          ctx.lineWidth = Math.max(1.2, t * 8.5 * curr.life);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
      }

      for (let i = p.trail.length - 1; i >= 0; i--) {
        p.trail[i].life -= 0.032;
        if (p.trail[i].life <= 0) p.trail.splice(i, 1);
      }

      // Draw soft glowing light particles
      for (let i = p.particles.length - 1; i >= 0; i--) {
        const pt = p.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vx *= 0.96;
        pt.vy *= 0.96;
        pt.life -= 1 / pt.maxLife;
        if (pt.life <= 0) {
          p.particles.splice(i, 1);
          continue;
        }
        const radius = pt.size * (0.6 + pt.life * 0.8);
        const radGrad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, radius * 3.4);
        radGrad.addColorStop(0, colorFor(pt.hue, pt.life * 0.78));
        radGrad.addColorStop(1, colorFor(pt.hue, 0));
        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, radius * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }

      p.rafId = requestAnimationFrame(tick);
    };

    pointer.current.rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('resize', resize);
      if (pointer.current.rafId) cancelAnimationFrame(pointer.current.rafId);
    };
  }, [prefersReducedMotion, isTouchDevice]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (prefersReducedMotion || isTouchDevice || !sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (!pointer.current.active) {
        pointer.current.currentX = x;
        pointer.current.currentY = y;
        pointer.current.lastX = x;
        pointer.current.lastY = y;
      }
      pointer.current.targetX = x;
      pointer.current.targetY = y;
      pointer.current.active = true;
    },
    [prefersReducedMotion, isTouchDevice]
  );

  const handleMouseLeave = useCallback(() => {
    pointer.current.active = false;
  }, []);

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full min-h-[92vh] sm:min-h-screen flex flex-col justify-between pt-[72px] overflow-hidden bg-slate-950"
    >
      {/* 1. Full-Screen Background Video (smooth fade-in, zero wrong-image poster flash) */}
      <div className="absolute inset-0 z-0 bg-[#090d18]">
        {/* Ambient matching brand glow while video buffers (never flashes OG card image) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 72% 40%, rgba(255,107,0,0.18) 0%, rgba(22,139,255,0.10) 35%, rgba(9,13,24,0) 70%), linear-gradient(135deg, #090d18 0%, #0f172a 55%, #111827 100%)',
          }}
        />
        <video
          src="/hero-video.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onCanPlay={() => setVideoReady(true)}
          onLoadedData={() => setVideoReady(true)}
          className={`w-full h-full object-cover object-center block scale-[1.01] transition-opacity duration-700 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
          aria-label="Aadvik Solutions full-screen background video"
        />

        {/* Subtle adaptive readability scrim (keeps video prominent on right & center!) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(95deg, rgba(9,13,24,0.88) 0%, rgba(15,23,42,0.68) 42%, rgba(15,23,42,0.28) 76%, rgba(15,23,42,0.22) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-44 pointer-events-none"
          style={{
            background: 'linear-gradient(to top, rgba(9,13,24,0.86) 0%, rgba(9,13,24,0) 100%)',
          }}
        />
      </div>

      {/* 2. Localized Mouse-Interactive Radial Light Halo (desktop only) */}
      {!prefersReducedMotion && !isTouchDevice && (
        <>
          <div
            ref={glowRef}
            className="pointer-events-none absolute top-0 left-0 z-[1] w-[480px] h-[480px] rounded-full will-change-transform opacity-0 transition-opacity duration-300"
            style={{
              background:
                'radial-gradient(circle, rgba(255,107,0,0.22) 0%, rgba(22,139,255,0.14) 40%, rgba(255,107,0,0) 72%)',
              mixBlendMode: 'screen',
            }}
          />
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 z-[2]"
            aria-hidden="true"
          />
        </>
      )}

      {/* 3. Main Left-Aligned Hero Content */}
      <div className="relative z-10 flex-1 flex items-center w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="max-w-2xl space-y-6">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-[#FF6B00] animate-pulse" />
            <span className="text-[11px] uppercase tracking-[0.18em] font-bold text-white/90">
              {settings.hero_subtitle || 'Future of Growth'}
            </span>
            <span className="text-white/30">|</span>
            <span className="text-[11px] text-orange-300 font-semibold hidden sm:inline">
              Raipur&apos;s Leading Digital Studio
            </span>
          </div>

          {/* Commanding Display Headline */}
          <h1
            className="text-4xl sm:text-6xl lg:text-[72px] font-extrabold text-white tracking-tight leading-[1.04] font-display"
            style={{ textShadow: '0 6px 28px rgba(0,0,0,0.45)' }}
          >
            Infinite solutions.
            <br />
            One <span className="text-[#FF6B00]">vision.</span>
          </h1>

          {/* Description */}
          <p
            className="text-sm sm:text-lg text-slate-200 max-w-xl leading-relaxed font-normal"
            style={{ textShadow: '0 2px 12px rgba(0,0,0,0.35)' }}
          >
            {settings.hero_description ||
              'Aadvik Solutions is a digital growth studio in Raipur, Chhattisgarh helping businesses scale with websites, official WhatsApp API automation, branding, performance marketing, and practical consulting.'}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <Button to="/portfolio" size="lg" variant="primary" id="hero-explore-work">
              <span>Explore Work</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>

            <Button
              to="/services"
              size="lg"
              variant="outline"
              id="hero-our-services"
              className="!border-white/35 !text-white !bg-white/10 hover:!bg-white/20 backdrop-blur-sm"
            >
              <span>Our Expertise</span>
              <ChevronRight className="w-4 h-4 text-[#FF6B00]" />
            </Button>
          </div>
        </div>
      </div>

      {/* 4. Bottom Stats Row (Horizontal, clean separators, crystal-clear over video) */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-10">
        <div className="border-t border-white/15 pt-6 grid grid-cols-3 gap-4 sm:gap-10 max-w-2xl">
          <div>
            <div className="text-2xl sm:text-4xl font-extrabold text-white font-display tracking-tight">
              360<span className="text-[#FF6B00]">°</span>
            </div>
            <div className="text-[11px] sm:text-xs text-slate-300 font-medium mt-1">
              Business Growth
            </div>
          </div>

          <div className="border-l border-white/15 pl-4 sm:pl-10">
            <div className="text-2xl sm:text-4xl font-extrabold text-white font-display tracking-tight">
              9<span className="text-[#FF6B00]">+</span>
            </div>
            <div className="text-[11px] sm:text-xs text-slate-300 font-medium mt-1">
              Core Disciplines
            </div>
          </div>

          <div className="border-l border-white/15 pl-4 sm:pl-10">
            <div className="text-2xl sm:text-4xl font-extrabold text-white font-display tracking-tight">
              100<span className="text-[#FF6B00]">%</span>
            </div>
            <div className="text-[11px] sm:text-xs text-slate-300 font-medium mt-1">
              Execution Focus
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
