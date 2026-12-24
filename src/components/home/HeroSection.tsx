import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { Button } from '../ui/Button';

export const HeroSection: React.FC = () => {
  const { settings } = useSite();
  const visualContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Inertia animation state (managed through refs for 60fps performance without re-render thrash)
  const animState = useRef({
    targetRotX: 0,
    targetRotY: 0,
    targetTransX: 0,
    targetTransY: 0,
    currentRotX: 0,
    currentRotY: 0,
    currentTransX: 0,
    currentTransY: 0,
    rafId: 0,
  });

  // Check accessibility & device capabilities
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const touchQuery = window.matchMedia('(hover: none) or (pointer: coarse)');

    setPrefersReducedMotion(motionQuery.matches);
    setIsTouchDevice(touchQuery.matches);

    const handleMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    const handleTouchChange = (e: MediaQueryListEvent) => setIsTouchDevice(e.matches);

    motionQuery.addEventListener('change', handleMotionChange);
    touchQuery.addEventListener('change', handleTouchChange);

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
      touchQuery.removeEventListener('change', handleTouchChange);
    };
  }, []);

  // Animation frame loop with natural inertia interpolation (LERP)
  useEffect(() => {
    if (prefersReducedMotion || isTouchDevice) return;

    const lerpFactor = 0.07; // Silky smooth inertia
    const element = visualContainerRef.current;
    if (!element) return;

    const animate = () => {
      const s = animState.current;

      // Smooth interpolation towards targets
      s.currentRotX += (s.targetRotX - s.currentRotX) * lerpFactor;
      s.currentRotY += (s.targetRotY - s.currentRotY) * lerpFactor;
      s.currentTransX += (s.targetTransX - s.currentTransX) * lerpFactor;
      s.currentTransY += (s.targetTransY - s.currentTransY) * lerpFactor;

      // Apply GPU-accelerated 3D transform strictly to the visual card
      element.style.transform = `perspective(1000px) rotateX(${s.currentRotX.toFixed(2)}deg) rotateY(${s.currentRotY.toFixed(2)}deg) translate3d(${s.currentTransX.toFixed(2)}px, ${s.currentTransY.toFixed(2)}px, 0)`;

      s.rafId = requestAnimationFrame(animate);
    };

    animState.current.rafId = requestAnimationFrame(animate);

    return () => {
      if (animState.current.rafId) cancelAnimationFrame(animState.current.rafId);
    };
  }, [prefersReducedMotion, isTouchDevice]);

  // Handle mousemove across the hero visual container with bounded limits
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || isTouchDevice || !visualContainerRef.current) return;

    const rect = visualContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Normalized coordinates (-0.5 to 0.5)
    const normX = x / rect.width - 0.5;
    const normY = y / rect.height - 0.5;

    // Subtle, elegant angle and translation bounds (max 6deg tilt, max 12px displacement)
    animState.current.targetRotY = normX * 8.5;
    animState.current.targetRotX = -normY * 8.5;
    animState.current.targetTransX = normX * 12;
    animState.current.targetTransY = normY * 12;
  }, [prefersReducedMotion, isTouchDevice]);

  // Handle mouseleave: gracefully glide back to resting state
  const handleMouseLeave = useCallback(() => {
    animState.current.targetRotX = 0;
    animState.current.targetRotY = 0;
    animState.current.targetTransX = 0;
    animState.current.targetTransY = 0;
  }, []);

  return (
    <section
      className="relative min-h-[90vh] flex items-center justify-center pt-28 pb-20 overflow-hidden bg-white bg-grid-pattern"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Subtle Warm Background Glow Accents */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-orange-400/10 via-amber-200/10 to-transparent rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 -left-32 w-96 h-96 bg-slate-200/50 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-80 h-80 bg-orange-300/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Hero Copy & CTA (Crisp, high contrast, stable) */}
          <div className="lg:col-span-6 text-left space-y-6">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#FF6B00] animate-pulse" />
              <span className="text-xs uppercase tracking-widest font-bold text-slate-700">
                {settings.hero_subtitle || 'Future of Growth'}
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-xs text-[#EA580C] font-semibold hidden sm:inline">
                Raipur's Leading Agency
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.08] font-display">
              Infinite solutions.<br />
              <span className="gradient-text">One vision.</span>
            </h1>

            {/* Description */}
            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              {settings.hero_description ||
                'Aadvik Solutions is a digital growth studio in Raipur, Chhattisgarh helping businesses scale with websites, official WhatsApp API automation, branding, performance marketing, and practical consulting.'}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button to="/portfolio" size="lg" variant="primary" id="hero-explore-work">
                <span>Explore Work</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>

              <Button to="/services" size="lg" variant="outline" id="hero-our-services">
                <span>Our Expertise</span>
                <ChevronRight className="w-4 h-4 text-[#FF6B00]" />
              </Button>
            </div>

            {/* Verified Highlights Strip */}
            <div className="pt-8 border-t border-slate-200/80 grid grid-cols-3 gap-6 max-w-lg">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
                  360<span className="text-[#FF6B00]">°</span>
                </div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">Brand & Ad Studio</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
                  9<span className="text-[#FF6B00]">+</span>
                </div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">Core Disciplines</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
                  100<span className="text-[#FF6B00]">%</span>
                </div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">Execution Focus</div>
              </div>
            </div>
          </div>

          {/* Right Column: Completely Clean, Unobstructed Hero Video Visual */}
          <div className="lg:col-span-6 relative perspective-1000">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              {/* Subtle Backglow Halo (Positioned strictly behind the card) */}
              <div
                className="absolute -inset-2 bg-gradient-to-r from-orange-500/20 via-amber-400/15 to-orange-500/20 rounded-3xl blur-2xl opacity-50 pointer-events-none"
                style={{
                  transform: 'translate3d(0, 0, -20px)',
                }}
              />

              {/* Main Video Container: STRICTLY CLEAN, ZERO OVERLAYS OR GRAPHICS ON TOP */}
              <div
                ref={visualContainerRef}
                className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/80 bg-black shadow-[0_25px_60px_-15px_rgba(15,23,42,0.18)] will-change-transform"
                style={{
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                }}
              >
                {/* 16:9 Aspect Ratio Frame with Video Only */}
                <div className="relative aspect-video w-full overflow-hidden bg-black">
                  <video
                    ref={videoRef}
                    src="/hero-video.mp4"
                    poster="/og/aadvik-default.png"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover block"
                    aria-label="Aadvik Solutions Hero Video"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
