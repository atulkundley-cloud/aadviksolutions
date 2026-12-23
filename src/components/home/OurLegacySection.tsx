import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Compass,
  Eye,
  Layers,
  Milestone,
  Rocket,
  Shield,
  Target,
  Zap,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';

interface LegacyMilestone {
  number: string;
  title: string;
  label: string;
  summary: string;
  detail: string;
  highlights: { label: string; value: string }[];
  icon: React.ComponentType<{ className?: string }>;
  ctaLabel: string;
  ctaTo: string;
  accent: string;
  tint: string;
}

export const OurLegacySection: React.FC = () => {
  const { settings, services, projects } = useSite();
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const isHeaderInView = useInView(headerRef, { once: true, amount: 0.35 });
  const prefersReducedMotion = useReducedMotion();

  // Scroll-linked timeline & subtle background evolution parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 22,
    restDelta: 0.001,
  });

  const bgRotate = useTransform(smoothScroll, [0, 1], [-18, 22]);
  const bgScale = useTransform(smoothScroll, [0, 0.5, 1], [0.92, 1.04, 1.1]);
  const bgY = useTransform(smoothScroll, [0, 1], [40, -40]);
  const scrollLineProgress = useTransform(smoothScroll, [0.12, 0.72], [0, 1]);

  const topProjects = useMemo(
    () => (projects || []).slice(0, 3),
    [projects]
  );

  const serviceCategories = useMemo(
    () =>
      (services || [])
        .slice(0, 4)
        .map((s) => s.title),
    [services]
  );

  const milestones: LegacyMilestone[] = useMemo(
    () => [
      {
        number: '01',
        title: 'Our Beginning',
        label: 'The Origin',
        summary:
          'Founded on a singular premise: ambitious brands deserve one unified growth partner under a single roof.',
        detail:
          'Headquartered in Raipur, Chhattisgarh, Aadvik Solutions started with a clear vision — bridging brand strategy, technology, digital marketing, and physical event execution without fragmenting a client’s growth across disconnected vendors.',
        highlights: [
          { label: 'Core Premise', value: 'Infinite solutions. One vision.' },
          { label: 'Headquarters', value: 'Raipur, Chhattisgarh' },
          { label: 'Focus', value: 'Creative, Tech & OOH Under One Roof' },
        ],
        icon: Compass,
        ctaLabel: 'Read Company Blueprint',
        ctaTo: '/about',
        accent: '#EA580C',
        tint: 'from-orange-50 via-white to-amber-50/70',
      },
      {
        number: '02',
        title: 'Our Journey',
        label: 'Evolution',
        summary:
          'Growing from creative brand execution into a multi-disciplinary digital, automation, and consulting ecosystem.',
        detail:
          'Across every phase, we expanded around what modern businesses actually need: serving high-growth companies, hospitality leaders, real estate developers, automotive dealerships, and cultural initiatives across Central India — and adding dedicated platforms for WhatsApp Automation, Business Consulting, and instant Business Websites.',
        highlights: [
          { label: 'Footprint', value: 'Central India & Digital Nationwide' },
          { label: 'Sectors Served', value: 'Hospitality, Real Estate, Retail & Auto' },
          { label: 'Expansion', value: 'SaaS, Automation & Consulting Arms' },
        ],
        icon: Milestone,
        ctaLabel: 'Explore Business Consulting',
        ctaTo: '/business-consulting',
        accent: '#0F766E',
        tint: 'from-teal-50 via-white to-emerald-50/60',
      },
      {
        number: '03',
        title: 'Our Expertise',
        label: 'Capabilities',
        summary:
          '360° creative, performance, web engineering, official WhatsApp API automation, and large-scale experiential execution.',
        detail:
          'Our specialists combine visual craft with commercial engineering — delivering brand identity systems, responsive React web platforms, high-intent ad campaigns, official Meta WhatsApp Business API workflows, outdoor hoardings, printing, and stadium-scale event staging.',
        highlights: (serviceCategories.length > 0
          ? serviceCategories.slice(0, 3).map((title, idx) => ({
              label: `Discipline 0${idx + 1}`,
              value: title,
            }))
          : [
              { label: 'Discipline 01', value: 'Brand Identity & Strategy' },
              { label: 'Discipline 02', value: 'Website Design & Development' },
              { label: 'Discipline 03', value: 'WhatsApp Business API & Automation' },
            ]),
        icon: Layers,
        ctaLabel: 'View All Services',
        ctaTo: '/services',
        accent: '#1D4ED8',
        tint: 'from-blue-50 via-white to-indigo-50/60',
      },
      {
        number: '04',
        title: 'Our Achievements',
        label: 'Verified Work',
        summary:
          'Proven execution across real client engagements featured in our live portfolio archive.',
        detail:
          'Rather than quoting inflated numbers, we let verified work speak for itself. Every showcase in our portfolio represents real strategic delivery across digital platforms, brand identities, campaigns, and on-ground activations.',
        highlights:
          topProjects.length > 0
            ? topProjects.map((project) => ({
                label: project.category || 'Portfolio Work',
                value: `${project.title}${project.client ? ` — ${project.client}` : ''}`,
              }))
            : [
                { label: 'Archive', value: 'Verified client case studies' },
                { label: 'Standards', value: 'End-to-end execution & QA' },
                { label: 'Portfolio', value: 'Updated live via CMS' },
              ],
        icon: Award,
        ctaLabel: 'Explore Full Portfolio',
        ctaTo: '/portfolio',
        accent: '#B45309',
        tint: 'from-amber-50 via-white to-orange-50/60',
      },
      {
        number: '05',
        title: 'Our Philosophy',
        label: 'Core Pillars',
        summary:
          'Four non-negotiable principles that guide every pixel, campaign, automation flow, and stage build.',
        detail:
          'Our work sits at the intersection of Aesthetic Supremacy, ROI-First Engineering, High-Velocity Execution, and Radical Transparency. Creative work without commercial momentum is vanity — so every initiative is built to earn trust and drive measurable growth.',
        highlights: [
          { label: 'Craft', value: 'Aesthetic Supremacy' },
          { label: 'Outcome', value: 'ROI-First Engineering' },
          { label: 'Ethics', value: 'High Velocity & Radical Transparency' },
        ],
        icon: Shield,
        ctaLabel: 'Our 4-Step Methodology',
        ctaTo: '/about',
        accent: '#6D28D9',
        tint: 'from-violet-50 via-white to-slate-50',
      },
      {
        number: '06',
        title: 'Our Vision',
        label: 'What’s Next',
        summary:
          'Empowering ambitious businesses to diagnose growth gaps, automate conversations, and launch online effortlessly.',
        detail:
          'We are building toward an integrated ecosystem where every business — from local founders to established enterprises — can access studio-grade branding, official WhatsApp AI automation, self-service websites, and practical consulting from one trusted partner.',
        highlights: [
          { label: 'Intelligence', value: 'Business Health Check & Consulting' },
          { label: 'Automation', value: 'Official WhatsApp Cloud API Platform' },
          { label: 'Digital Access', value: 'Get Your Website Builder' },
        ],
        icon: Rocket,
        ctaLabel: 'Start Your Project',
        ctaTo: '/contact',
        accent: '#EA580C',
        tint: 'from-orange-50 via-white to-rose-50/60',
      },
    ],
    [serviceCategories, topProjects]
  );

  const activeMilestone = milestones[activeIndex];
  const ActiveIcon = activeMilestone.icon;
  const activeRatio = (activeIndex + 0.5) / milestones.length;

  const goNext = () =>
    setActiveIndex((prev) => Math.min(prev + 1, milestones.length - 1));
  const goPrev = () => setActiveIndex((prev) => Math.max(prev - 1, 0));

  return (
    <section
      id="our-legacy"
      ref={sectionRef}
      className="relative py-24 sm:py-32 bg-[#FAF8F5] border-t border-slate-200/80 overflow-x-clip"
    >
      {/* Subtle Animated Background Evolution Visual */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center"
      >
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { rotate: bgRotate, scale: bgScale, y: bgY }
          }
          className="relative w-[920px] h-[920px] max-w-[140vw] opacity-[0.42]"
        >
          <svg
            viewBox="0 0 800 800"
            className="w-full h-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="400"
              cy="400"
              r="340"
              stroke="url(#legacyRingGrad)"
              strokeWidth="1"
              strokeDasharray="6 10"
            />
            <circle
              cx="400"
              cy="400"
              r="265"
              stroke="url(#legacyRingGrad)"
              strokeWidth="1"
              opacity="0.7"
            />
            <circle
              cx="400"
              cy="400"
              r="185"
              stroke="#EA580C"
              strokeWidth="0.9"
              strokeDasharray="3 9"
              opacity="0.35"
            />
            <path
              d="M110 530 C 260 470, 360 320, 690 220"
              stroke="url(#legacyArcGrad)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient
                id="legacyRingGrad"
                x1="0"
                y1="0"
                x2="800"
                y2="800"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#FF6B00" stopOpacity="0.4" />
                <stop offset="0.5" stopColor="#0F172A" stopOpacity="0.16" />
                <stop offset="1" stopColor="#EA580C" stopOpacity="0.06" />
              </linearGradient>
              <linearGradient
                id="legacyArcGrad"
                x1="110"
                y1="530"
                x2="690"
                y2="220"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#FF6B00" stopOpacity="0" />
                <stop offset="0.5" stopColor="#FF6B00" stopOpacity="0.45" />
                <stop offset="1" stopColor="#0F172A" stopOpacity="0.1" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>

        {/* Soft ambient radial wash */}
        <div
          className="absolute top-12 left-1/2 -translate-x-1/2 w-[640px] h-[320px] rounded-full blur-3xl opacity-30"
          style={{
            background:
              'radial-gradient(circle, rgba(255,107,0,0.22) 0%, rgba(250,248,245,0) 70%)',
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Centerpiece Header: "OUR LEGACY" */}
        <div ref={headerRef} className="text-center max-w-4xl mx-auto mb-16 sm:mb-20">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={isHeaderInView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.26em] text-[#EA580C] font-bold mb-5"
          >
            <span className="w-6 h-px bg-[#FF6B00]" />
            <span>A Legacy in Motion</span>
            <span className="w-6 h-px bg-[#FF6B00]" />
          </motion.div>

          <motion.h2
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={isHeaderInView ? { opacity: 1, y: 0, scale: 1 } : undefined}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="font-display font-extrabold tracking-[-0.04em] leading-[0.95] text-slate-900 select-none text-[clamp(3.1rem,8.5vw,6.8rem)]"
          >
            OUR{' '}
            <span className="gradient-text-orange">LEGACY</span>
          </motion.h2>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={isHeaderInView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.6, delay: 0.14 }}
            className="mt-6 text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed"
          >
            Six chapters shaping {settings.company_name || 'Aadvik Solutions'} — from our founding premise in Raipur to a unified creative, automation, and digital growth ecosystem.
          </motion.p>
        </div>

        {/* DESKTOP: Cinematic Alternating Horizontal Timeline */}
        <div className="hidden lg:block">
          <div className="relative py-8">
            {/* Base Timeline Rail */}
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-slate-200/90 rounded-full" />

            {/* Scroll-drawn Ambient Progress Line */}
            <motion.div
              style={
                prefersReducedMotion
                  ? { scaleX: 1, transformOrigin: '0% 50%' }
                  : { scaleX: scrollLineProgress, transformOrigin: '0% 50%' }
              }
              className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] rounded-full bg-gradient-to-r from-[#FF6B00]/50 via-[#EA580C]/70 to-[#0F172A]/40"
            />

            {/* Active Chapter Highlight Line */}
            <motion.div
              animate={{ scaleX: activeRatio }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 120, damping: 24 }
              }
              style={{ transformOrigin: '0% 50%' }}
              className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[3px] rounded-full bg-gradient-to-r from-[#FF6B00] to-[#EA580C] shadow-[0_0_16px_rgba(255,107,0,0.4)]"
            />

            {/* 6 Alternating Milestones */}
            <div className="grid grid-cols-6 gap-4 relative z-10">
              {milestones.map((item, idx) => {
                const Icon = item.icon;
                const isTop = idx % 2 === 0;
                const isActive = idx === activeIndex;
                const isPast = idx < activeIndex;

                return (
                  <div
                    key={item.number}
                    className="relative flex flex-col items-center h-[410px]"
                  >
                    {/* Top Slot Card (odd chapters: 01, 03, 05) */}
                    <div className="flex-1 w-full flex flex-col justify-end pb-7">
                      {isTop && (
                        <motion.button
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, y: -26, scale: 0.94 }
                          }
                          whileInView={{ opacity: 1, y: 0, scale: 1 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{
                            duration: 0.55,
                            delay: idx * 0.08,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          whileHover={prefersReducedMotion ? undefined : { y: -5 }}
                          className={`group text-left w-full rounded-2xl p-4 border transition-all duration-300 relative overflow-hidden ${
                            isActive
                              ? 'bg-white border-[#FF6B00]/60 shadow-[0_20px_45px_-16px_rgba(234,88,12,0.28)]'
                              : isPast
                                ? 'bg-white/90 border-slate-200 hover:border-orange-300/80 shadow-sm'
                                : 'bg-white/75 border-slate-200/80 hover:border-slate-300 opacity-85 hover:opacity-100'
                          }`}
                        >
                          <div
                            className={`absolute inset-0 bg-gradient-to-br ${item.tint} opacity-60 pointer-events-none`}
                          />
                          <div className="relative z-10">
                            <div className="flex items-center justify-between mb-2.5">
                              <span
                                className="font-display text-xs font-extrabold tracking-widest"
                                style={{ color: isActive ? item.accent : '#64748B' }}
                              >
                                {item.number}
                              </span>
                              <div
                                className="w-7 h-7 rounded-lg flex items-center justify-center border border-slate-200/70 bg-white/90"
                                style={{ color: isActive ? item.accent : '#475569' }}
                              >
                                <Icon className="w-3.5 h-3.5" />
                              </div>
                            </div>
                            <h3 className="font-display text-[15px] font-bold text-slate-900 leading-snug mb-1">
                              {item.title}
                            </h3>
                            <p className="text-[11.5px] text-slate-600 leading-relaxed line-clamp-2">
                              {item.summary}
                            </p>
                          </div>
                        </motion.button>
                      )}
                    </div>

                    {/* Vertical Connector Line */}
                    <div
                      className={`absolute left-1/2 -translate-x-1/2 w-px transition-colors duration-300 ${
                        isTop ? 'bottom-1/2 h-7' : 'top-1/2 h-7'
                      } ${isActive ? 'bg-[#FF6B00]' : 'bg-slate-300'}`}
                    />

                    {/* Central Timeline Node */}
                    <button
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Select milestone ${item.number}: ${item.title}`}
                      className="relative z-20 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2 rounded-full"
                    >
                      <motion.div
                        animate={
                          isActive
                            ? { scale: 1.25 }
                            : { scale: 1 }
                        }
                        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                        className={`w-5 h-5 rounded-full flex items-center justify-center border-2 transition-colors ${
                          isActive
                            ? 'bg-[#FF6B00] border-white shadow-[0_0_0_5px_rgba(255,107,0,0.18)]'
                            : isPast
                              ? 'bg-[#EA580C] border-white shadow-sm'
                              : 'bg-white border-slate-300 hover:border-[#FF6B00]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isActive || isPast ? 'bg-white' : 'bg-slate-300'
                          }`}
                        />
                      </motion.div>
                    </button>

                    {/* Bottom Slot Card (even chapters: 02, 04, 06) */}
                    <div className="flex-1 w-full flex flex-col justify-start pt-7">
                      {!isTop && (
                        <motion.button
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, y: 26, scale: 0.94 }
                          }
                          whileInView={{ opacity: 1, y: 0, scale: 1 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{
                            duration: 0.55,
                            delay: idx * 0.08,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          whileHover={prefersReducedMotion ? undefined : { y: 5 }}
                          className={`group text-left w-full rounded-2xl p-4 border transition-all duration-300 relative overflow-hidden ${
                            isActive
                              ? 'bg-white border-[#FF6B00]/60 shadow-[0_20px_45px_-16px_rgba(234,88,12,0.28)]'
                              : isPast
                                ? 'bg-white/90 border-slate-200 hover:border-orange-300/80 shadow-sm'
                                : 'bg-white/75 border-slate-200/80 hover:border-slate-300 opacity-85 hover:opacity-100'
                          }`}
                        >
                          <div
                            className={`absolute inset-0 bg-gradient-to-br ${item.tint} opacity-60 pointer-events-none`}
                          />
                          <div className="relative z-10">
                            <div className="flex items-center justify-between mb-2.5">
                              <span
                                className="font-display text-xs font-extrabold tracking-widest"
                                style={{ color: isActive ? item.accent : '#64748B' }}
                              >
                                {item.number}
                              </span>
                              <div
                                className="w-7 h-7 rounded-lg flex items-center justify-center border border-slate-200/70 bg-white/90"
                                style={{ color: isActive ? item.accent : '#475569' }}
                              >
                                <Icon className="w-3.5 h-3.5" />
                              </div>
                            </div>
                            <h3 className="font-display text-[15px] font-bold text-slate-900 leading-snug mb-1">
                              {item.title}
                            </h3>
                            <p className="text-[11.5px] text-slate-600 leading-relaxed line-clamp-2">
                              {item.summary}
                            </p>
                          </div>
                        </motion.button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Chapter Spotlight Panel */}
          <div className="mt-8 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeMilestone.number}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.99 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="relative rounded-3xl bg-[#0F172A] text-white p-8 xl:p-11 border border-slate-800 shadow-[0_30px_70px_-24px_rgba(15,23,42,0.4)] overflow-hidden"
              >
                {/* Subtle Editorial Watermark Number */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute -right-4 -bottom-10 font-display font-black text-[12rem] leading-none text-white/[0.04]"
                >
                  {activeMilestone.number}
                </div>

                {/* Subtle Accent Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full blur-3xl opacity-25"
                  style={{ backgroundColor: activeMilestone.accent }}
                />

                <div className="relative z-10 grid grid-cols-12 gap-8 items-center">
                  <div className="col-span-7 space-y-5">
                    <div className="flex items-center gap-3">
                      <span
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest border border-white/15 bg-white/5"
                        style={{ color: '#FDBA74' }}
                      >
                        <ActiveIcon className="w-3.5 h-3.5" />
                        <span>
                          Chapter {activeMilestone.number} — {activeMilestone.label}
                        </span>
                      </span>
                    </div>

                    <h3 className="font-display text-3xl xl:text-4xl font-extrabold tracking-tight text-white">
                      {activeMilestone.title}
                    </h3>

                    <p className="text-slate-300 text-sm xl:text-base leading-relaxed max-w-2xl">
                      {activeMilestone.detail}
                    </p>

                    <div className="pt-2 flex items-center gap-4">
                      <Link
                        to={activeMilestone.ctaTo}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white text-sm font-semibold transition-colors shadow-lg shadow-orange-600/20"
                      >
                        <span>{activeMilestone.ctaLabel}</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>

                      <div className="flex items-center gap-2 ml-2">
                        <button
                          type="button"
                          onClick={goPrev}
                          disabled={activeIndex === 0}
                          aria-label="Previous chapter"
                          className="w-10 h-10 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={goNext}
                          disabled={activeIndex === milestones.length - 1}
                          aria-label="Next chapter"
                          className="w-10 h-10 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Verified Highlights Column */}
                  <div className="col-span-5 space-y-3">
                    {activeMilestone.highlights.map((hl, hIdx) => (
                      <motion.div
                        key={`${activeMilestone.number}-${hIdx}`}
                        initial={
                          prefersReducedMotion ? false : { opacity: 0, x: 16 }
                        }
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.06 + hIdx * 0.06, duration: 0.35 }}
                        className="rounded-2xl bg-white/[0.06] border border-white/10 px-5 py-3.5 backdrop-blur-sm"
                      >
                        <div className="text-[10px] uppercase tracking-widest text-orange-300/90 font-bold mb-1">
                          {hl.label}
                        </div>
                        <div className="text-sm font-semibold text-white leading-snug">
                          {hl.value}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* MOBILE & TABLET: Vertical Scroll-Linked Timeline */}
        <div className="lg:hidden relative pl-8 sm:pl-10">
          {/* Vertical Track */}
          <div className="absolute left-3 sm:left-4 top-2 bottom-2 w-[2px] bg-slate-200 rounded-full" />
          <motion.div
            style={
              prefersReducedMotion
                ? { scaleY: 1, transformOrigin: '50% 0%' }
                : { scaleY: scrollLineProgress, transformOrigin: '50% 0%' }
            }
            className="absolute left-3 sm:left-4 top-2 bottom-2 w-[2px] bg-gradient-to-b from-[#FF6B00] via-[#EA580C] to-slate-900/40 rounded-full"
          />

          <div className="space-y-5">
            {milestones.map((item, idx) => {
              const Icon = item.icon;
              const isOpen = idx === activeIndex;

              return (
                <motion.div
                  key={item.number}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, x: 18, y: 12 }
                  }
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                  className="relative"
                >
                  {/* Node Dot */}
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Open chapter ${item.number}: ${item.title}`}
                    className={`absolute -left-[25px] sm:-left-[29px] top-5 w-4 h-4 rounded-full border-2 transition-all ${
                      isOpen
                        ? 'bg-[#FF6B00] border-white shadow-[0_0_0_4px_rgba(255,107,0,0.2)] scale-110'
                        : 'bg-white border-slate-300'
                    }`}
                  />

                  <div
                    onClick={() => setActiveIndex(idx)}
                    className={`rounded-2xl border p-5 cursor-pointer transition-all duration-300 ${
                      isOpen
                        ? 'bg-white border-[#FF6B00]/50 shadow-[0_14px_34px_-14px_rgba(234,88,12,0.25)]'
                        : 'bg-white/90 border-slate-200/80 shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span
                            className="text-xs font-extrabold font-display tracking-widest"
                            style={{ color: item.accent }}
                          >
                            {item.number}
                          </span>
                          <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">
                            {item.label}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-slate-900">
                          {item.title}
                        </h3>
                      </div>
                      <div
                        className="w-9 h-9 rounded-xl bg-orange-50/70 border border-orange-100 flex items-center justify-center shrink-0"
                        style={{ color: item.accent }}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.summary}
                    </p>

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
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-4 mt-4 border-t border-slate-100 space-y-3">
                            <p className="text-xs text-slate-700 leading-relaxed">
                              {item.detail}
                            </p>
                            <div className="space-y-2">
                              {item.highlights.map((hl, hIdx) => (
                                <div
                                  key={hIdx}
                                  className="rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2"
                                >
                                  <div className="text-[9.5px] uppercase tracking-wider text-[#EA580C] font-bold">
                                    {hl.label}
                                  </div>
                                  <div className="text-xs font-semibold text-slate-900">
                                    {hl.value}
                                  </div>
                                </div>
                              ))}
                            </div>
                            <Link
                              to={item.ctaTo}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA580C] hover:text-[#C2410C] pt-1"
                            >
                              <span>{item.ctaLabel}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Minimal Pillar Strip (verified pillars from AboutPage) */}
        <div className="mt-12 pt-8 border-t border-slate-200/70 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Eye, label: 'Aesthetic Supremacy' },
            { icon: Target, label: 'ROI-First Engineering' },
            { icon: Zap, label: 'High-Velocity Execution' },
            { icon: Shield, label: 'Radical Transparency' },
          ].map((pillar) => {
            const PIcon = pillar.icon;
            return (
              <div
                key={pillar.label}
                className="flex items-center gap-2.5 text-xs sm:text-[13px] font-semibold text-slate-700"
              >
                <div className="w-7 h-7 rounded-lg bg-white border border-slate-200/90 flex items-center justify-center text-[#FF6B00] shrink-0 shadow-sm">
                  <PIcon className="w-3.5 h-3.5" />
                </div>
                <span>{pillar.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
