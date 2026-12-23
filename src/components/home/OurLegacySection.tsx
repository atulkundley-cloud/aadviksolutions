import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import {
  Award,
  Compass,
  Layers,
  Milestone,
  Rocket,
  Shield,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';

interface LegacyMilestone {
  number: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

interface MilestoneNodeProps {
  item: LegacyMilestone;
  index: number;
  total: number;
  isTop: boolean;
  isActive: boolean;
  hasAnyActive: boolean;
  isPast: boolean;
  isInView: boolean;
  prefersReducedMotion: boolean | null;
  onEnter: (idx: number) => void;
  onLeave: () => void;
  onClick: (idx: number) => void;
}

const DesktopMilestoneNode: React.FC<MilestoneNodeProps> = ({
  item,
  index,
  total,
  isTop,
  isActive,
  hasAnyActive,
  isPast,
  isInView,
  prefersReducedMotion,
  onEnter,
  onLeave,
  onClick,
}) => {
  const Icon = item.icon;

  // Smart horizontal alignment so edge popups never clip off screen
  const popupAlign =
    index === 0
      ? 'left-0'
      : index === total - 1
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  const pointerAlign =
    index === 0
      ? 'left-14'
      : index === total - 1
        ? 'right-14'
        : 'left-1/2 -translate-x-1/2';

  // Floating popup opens opposite the card so the milestone title & popup are both visible
  const popupPositionClass = isTop
    ? 'top-[calc(50%+26px)]'
    : 'bottom-[calc(50%+26px)]';

  const isDimmed = hasAnyActive && !isActive;

  return (
    <div
      className="relative flex flex-col items-center h-[390px]"
      onMouseEnter={() => onEnter(index)}
      onMouseLeave={onLeave}
    >
      {/* Top Slot (01, 03, 05) */}
      <div className="flex-1 w-full flex flex-col justify-end pb-9">
        {isTop && (
          <motion.button
            type="button"
            onClick={() => onClick(index)}
            onFocus={() => onEnter(index)}
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: -22, scale: 0.94 }
            }
            animate={
              isInView
                ? {
                    opacity: isDimmed ? 0.58 : 1,
                    y: isActive ? -6 : 0,
                    scale: isActive ? 1.03 : 1,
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
                    opacity: { duration: 0.25 },
                    delay: isInView && !hasAnyActive ? 0.22 + index * 0.08 : 0,
                  }
            }
            aria-expanded={isActive}
            className={`group w-full rounded-2xl px-4 py-5 border text-center transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2 ${
              isActive
                ? 'bg-white border-[#FF6B00]/65 shadow-[0_22px_48px_-16px_rgba(234,88,12,0.24)]'
                : 'bg-white/80 border-slate-200/90 hover:border-orange-300/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.08)]'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <span
                className="font-display text-xs font-extrabold tracking-[0.2em] transition-colors"
                style={{ color: isActive ? '#EA580C' : '#94A3B8' }}
              >
                {item.number}
              </span>
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : isActive
                      ? { rotate: 8, scale: 1.12 }
                      : { rotate: 0, scale: 1 }
                }
                transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                  isActive
                    ? 'bg-orange-50 border-orange-200 text-[#EA580C]'
                    : 'bg-slate-50 border-slate-200/80 text-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
              </motion.div>
            </div>
            <h3 className="font-display text-[15px] font-bold text-slate-900 tracking-tight leading-snug">
              {item.title}
            </h3>
          </motion.button>
        )}
      </div>

      {/* Animated Vertical Connector Pin */}
      <motion.div
        animate={{
          backgroundColor: isActive ? '#FF6B00' : isPast ? '#FB923C' : '#CBD5E1',
          scaleY: isActive ? 1.12 : 1,
        }}
        transition={{ duration: 0.25 }}
        className={`absolute left-1/2 -translate-x-1/2 w-[1.5px] origin-center pointer-events-none ${
          isTop ? 'bottom-1/2 h-9' : 'top-1/2 h-9'
        }`}
      />

      {/* Central Timeline Marker Circle */}
      <button
        type="button"
        onClick={() => onClick(index)}
        onFocus={() => onEnter(index)}
        aria-label={`Milestone ${item.number}: ${item.title}`}
        className="relative z-20 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-4 rounded-full"
      >
        {/* Outer Ambient Glow Ring */}
        <motion.span
          aria-hidden="true"
          animate={
            isActive
              ? { scale: 1.9, opacity: 1 }
              : { scale: 1, opacity: 0 }
          }
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="absolute inset-0 rounded-full bg-[#FF6B00]/20 pointer-events-none"
        />

        <motion.div
          initial={prefersReducedMotion ? false : { scale: 0, opacity: 0 }}
          animate={
            isInView
              ? {
                  scale: isActive ? 1.28 : 1,
                  opacity: 1,
                }
              : undefined
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.15 }
              : {
                  type: 'spring',
                  stiffness: 260,
                  damping: 20,
                  delay: isInView && !hasAnyActive ? 0.15 + index * 0.08 : 0,
                }
          }
          className={`relative w-5 h-5 rounded-full flex items-center justify-center border-2 transition-colors duration-250 ${
            isActive
              ? 'bg-[#FF6B00] border-white shadow-[0_0_18px_rgba(255,107,0,0.45)]'
              : isPast
                ? 'bg-[#EA580C] border-white shadow-sm'
                : 'bg-white border-slate-300'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              isActive || isPast ? 'bg-white' : 'bg-slate-300'
            }`}
          />
        </motion.div>
      </button>

      {/* Bottom Slot (02, 04, 06) */}
      <div className="flex-1 w-full flex flex-col justify-start pt-9">
        {!isTop && (
          <motion.button
            type="button"
            onClick={() => onClick(index)}
            onFocus={() => onEnter(index)}
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 22, scale: 0.94 }
            }
            animate={
              isInView
                ? {
                    opacity: isDimmed ? 0.58 : 1,
                    y: isActive ? 6 : 0,
                    scale: isActive ? 1.03 : 1,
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
                    opacity: { duration: 0.25 },
                    delay: isInView && !hasAnyActive ? 0.22 + index * 0.08 : 0,
                  }
            }
            aria-expanded={isActive}
            className={`group w-full rounded-2xl px-4 py-5 border text-center transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2 ${
              isActive
                ? 'bg-white border-[#FF6B00]/65 shadow-[0_22px_48px_-16px_rgba(234,88,12,0.24)]'
                : 'bg-white/80 border-slate-200/90 hover:border-orange-300/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.08)]'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <span
                className="font-display text-xs font-extrabold tracking-[0.2em] transition-colors"
                style={{ color: isActive ? '#EA580C' : '#94A3B8' }}
              >
                {item.number}
              </span>
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : isActive
                      ? { rotate: 8, scale: 1.12 }
                      : { rotate: 0, scale: 1 }
                }
                transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                  isActive
                    ? 'bg-orange-50 border-orange-200 text-[#EA580C]'
                    : 'bg-slate-50 border-slate-200/80 text-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
              </motion.div>
            </div>
            <h3 className="font-display text-[15px] font-bold text-slate-900 tracking-tight leading-snug">
              {item.title}
            </h3>
          </motion.button>
        )}
      </div>

      {/* Floating Hover Description Popup (pointer stays interactive inside combined region) */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            key={`popup-${item.number}`}
            role="tooltip"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: isTop ? 12 : -12, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: isTop ? 8 : -8, scale: 0.96 }
            }
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute z-40 w-[300px] xl:w-[320px] ${popupAlign} ${popupPositionClass}`}
            onMouseEnter={() => onEnter(index)}
            onMouseLeave={onLeave}
          >
            {/* Invisible hover bridge between circle/timeline and popup so mouse movement never triggers close */}
            <div
              aria-hidden="true"
              className={`absolute inset-x-0 h-7 ${
                isTop ? '-top-7' : '-bottom-7'
              }`}
            />

            <div className="relative rounded-2xl bg-white border border-slate-200/90 p-5 shadow-[0_24px_60px_-16px_rgba(15,23,42,0.22)]">
              {/* Pointer Arrow */}
              <div
                aria-hidden="true"
                className={`absolute w-3.5 h-3.5 bg-white rotate-45 border-slate-200/90 ${pointerAlign} ${
                  isTop
                    ? '-top-[7px] border-l border-t'
                    : '-bottom-[7px] border-r border-b'
                }`}
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-orange-50 border border-orange-200/80 text-[#EA580C]">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="font-display text-xs font-extrabold tracking-[0.2em] text-[#EA580C]">
                      {item.number}
                    </span>
                  </div>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
                </div>

                <h4 className="font-display text-base font-bold text-slate-900 mb-1.5">
                  {item.title}
                </h4>

                <p className="text-[13px] text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const OurLegacySection: React.FC = () => {
  const { settings } = useSite();
  const [activeMilestone, setActiveMilestone] = useState<number | null>(null);
  const [mobileOpenIndex, setMobileOpenIndex] = useState<number | null>(0);
  const closeTimerRef = useRef<number | null>(null);
  const introTimerRef = useRef<number | null>(null);
  const introPlayedRef = useRef(false);

  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.28 });
  const prefersReducedMotion = useReducedMotion();

  const milestones: LegacyMilestone[] = useMemo(
    () => [
      {
        number: '01',
        title: 'Our Beginning',
        description:
          'Founded on a singular premise in Raipur, Chhattisgarh: ambitious brands deserve one unified growth partner bridging strategy, technology, marketing, and physical execution under one roof.',
        icon: Compass,
        accent: '#EA580C',
      },
      {
        number: '02',
        title: 'Our Journey',
        description:
          'Evolving from core creative execution into a multi-disciplinary partner serving high-growth companies, hospitality leaders, real estate groups, automotive dealerships, and cultural initiatives across Central India.',
        icon: Milestone,
        accent: '#EA580C',
      },
      {
        number: '03',
        title: 'Our Expertise',
        description:
          'Delivering 360° capabilities spanning brand identity, graphic design, social media, performance marketing, modern web development, official WhatsApp API automation, outdoor advertising, printing, and events.',
        icon: Layers,
        accent: '#EA580C',
      },
      {
        number: '04',
        title: 'Our Achievements',
        description:
          'Measured through real client work featured in our live portfolio — combining strategic clarity, refined craft, and end-to-end execution across digital and on-ground brand experiences.',
        icon: Award,
        accent: '#EA580C',
      },
      {
        number: '05',
        title: 'Our Philosophy',
        description:
          'Guided by four foundational pillars: Aesthetic Supremacy, ROI-First Engineering, High-Velocity Execution, and Radical Transparency in every partnership and campaign we deliver.',
        icon: Shield,
        accent: '#EA580C',
      },
      {
        number: '06',
        title: 'Our Vision',
        description:
          'Building an integrated ecosystem where businesses can assess operational health, launch online effortlessly, automate customer conversations, and scale sustainably with one trusted partner.',
        icon: Rocket,
        accent: '#EA580C',
      },
    ],
    []
  );

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const handleEnter = useCallback(
    (idx: number) => {
      clearCloseTimer();
      setActiveMilestone(idx);
    },
    [clearCloseTimer]
  );

  const handleLeave = useCallback(() => {
    clearCloseTimer();
    // Small debounce delay prevents flickering while moving between milestone & popup
    closeTimerRef.current = window.setTimeout(() => {
      setActiveMilestone(null);
    }, 150);
  }, [clearCloseTimer]);

  const handleClick = useCallback(
    (idx: number) => {
      clearCloseTimer();
      setActiveMilestone((prev) => (prev === idx ? null : idx));
    },
    [clearCloseTimer]
  );

  // Brief automatic spotlight on milestone 01 when entering viewport on desktop
  useEffect(() => {
    if (!isInView || introPlayedRef.current || prefersReducedMotion) return;
    introPlayedRef.current = true;

    const showTimer = window.setTimeout(() => {
      if (window.innerWidth >= 1024) {
        setActiveMilestone(0);
        introTimerRef.current = window.setTimeout(() => {
          setActiveMilestone((prev) => (prev === 0 ? null : prev));
        }, 2200);
      }
    }, 950);

    return () => {
      window.clearTimeout(showTimer);
      if (introTimerRef.current !== null) {
        window.clearTimeout(introTimerRef.current);
      }
    };
  }, [isInView, prefersReducedMotion]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      clearCloseTimer();
      if (introTimerRef.current !== null) {
        window.clearTimeout(introTimerRef.current);
      }
    };
  }, [clearCloseTimer]);

  const lineProgress =
    activeMilestone !== null
      ? (activeMilestone + 0.5) / milestones.length
      : 0;

  return (
    <section
      id="our-legacy"
      ref={sectionRef}
      className="relative py-24 sm:py-32 bg-[#FAF7F2] border-t border-slate-200/80 overflow-x-clip"
    >
      {/* Subtle Decorative Concentric Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center"
      >
        <div className="relative w-[780px] h-[780px] opacity-35">
          <div className="absolute inset-0 rounded-full border border-dashed border-orange-300/60" />
          <div className="absolute inset-16 rounded-full border border-slate-300/50" />
          <div className="absolute inset-36 rounded-full border border-orange-200/50" />
        </div>
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[260px] rounded-full blur-3xl opacity-25"
          style={{
            background:
              'radial-gradient(circle, rgba(255,107,0,0.28) 0%, rgba(250,247,242,0) 70%)',
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Minimal Editorial Heading */}
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={isInView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.26em] text-[#EA580C] font-bold mb-4"
          >
            <span className="w-6 h-px bg-[#FF6B00]" />
            <span>Our Story</span>
            <span className="w-6 h-px bg-[#FF6B00]" />
          </motion.div>

          <motion.h2
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={isInView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.6, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.05]"
          >
            Our <span className="text-[#FF6B00]">Legacy</span>
          </motion.h2>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={isInView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.55, delay: 0.14 }}
            className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed"
          >
            Hover over each milestone to explore the journey shaping{' '}
            {settings.company_name || 'Aadvik Solutions'}.
          </motion.p>
        </div>

        {/* DESKTOP: Interactive Horizontal Timeline with Hover Popups */}
        <div className="hidden lg:block relative py-6">
          {/* Base Subtle Horizontal Rail */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { scaleX: 1, transformOrigin: '0% 50%' }
                : { scaleX: 0, transformOrigin: '0% 50%' }
            }
            animate={isInView ? { scaleX: 1 } : undefined}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-slate-200/95 rounded-full"
          />

          {/* Active Animated Highlight Progression Segment */}
          <motion.div
            animate={{ scaleX: lineProgress }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 140, damping: 24 }
            }
            style={{ transformOrigin: '0% 50%' }}
            className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2.5px] rounded-full bg-gradient-to-r from-[#FF6B00] to-[#EA580C] shadow-[0_0_14px_rgba(255,107,0,0.4)] pointer-events-none"
          />

          {/* 6 Minimal Milestone Nodes */}
          <div className="grid grid-cols-6 gap-5 relative z-10">
            {milestones.map((item, idx) => (
              <DesktopMilestoneNode
                key={item.number}
                item={item}
                index={idx}
                total={milestones.length}
                isTop={idx % 2 === 0}
                isActive={activeMilestone === idx}
                hasAnyActive={activeMilestone !== null}
                isPast={activeMilestone !== null && idx < activeMilestone}
                isInView={isInView}
                prefersReducedMotion={prefersReducedMotion}
                onEnter={handleEnter}
                onLeave={handleLeave}
                onClick={handleClick}
              />
            ))}
          </div>
        </div>

        {/* MOBILE & TABLET: Clean Vertical Tap-to-Expand Timeline */}
        <div className="lg:hidden relative pl-8 sm:pl-10">
          <motion.div
            initial={
              prefersReducedMotion
                ? { scaleY: 1, transformOrigin: '50% 0%' }
                : { scaleY: 0, transformOrigin: '50% 0%' }
            }
            animate={isInView ? { scaleY: 1 } : undefined}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-3 sm:left-4 top-3 bottom-3 w-[2px] bg-gradient-to-b from-[#FF6B00] via-orange-300 to-slate-200 rounded-full"
          />

          <div className="space-y-4">
            {milestones.map((item, idx) => {
              const Icon = item.icon;
              const isOpen = mobileOpenIndex === idx;

              return (
                <motion.div
                  key={item.number}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 16 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative"
                >
                  {/* Vertical Marker Dot */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[25px] sm:-left-[29px] top-6 w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                      isOpen
                        ? 'bg-[#FF6B00] border-white shadow-[0_0_0_4px_rgba(255,107,0,0.2)] scale-110'
                        : 'bg-white border-slate-300'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setMobileOpenIndex((prev) => (prev === idx ? null : idx))
                    }
                    aria-expanded={isOpen}
                    className={`w-full text-left rounded-2xl border p-5 transition-all duration-300 ${
                      isOpen
                        ? 'bg-white border-[#FF6B00]/55 shadow-[0_16px_38px_-16px_rgba(234,88,12,0.24)]'
                        : 'bg-white/85 border-slate-200/90 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors shrink-0 ${
                            isOpen
                              ? 'bg-orange-50 border-orange-200 text-[#EA580C]'
                              : 'bg-slate-50 border-slate-200/80 text-slate-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div>
                          <span
                            className={`block font-display text-[11px] font-extrabold tracking-[0.2em] ${
                              isOpen ? 'text-[#EA580C]' : 'text-slate-400'
                            }`}
                          >
                            {item.number}
                          </span>
                          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                            {item.title}
                          </h3>
                        </div>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold transition-transform duration-300 ${
                          isOpen
                            ? 'border-[#FF6B00] text-[#FF6B00] rotate-45'
                            : 'border-slate-300 text-slate-400'
                        }`}
                      >
                        +
                      </span>
                    </div>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, height: 0 }
                          }
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={
                            prefersReducedMotion
                              ? undefined
                              : { opacity: 0, height: 0 }
                          }
                          transition={{
                            duration: 0.28,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <p className="pt-3.5 mt-3.5 border-t border-slate-100 text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {item.description}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
