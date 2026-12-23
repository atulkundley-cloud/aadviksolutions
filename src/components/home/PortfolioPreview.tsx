import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  PanInfo,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Pause,
  Play,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { Project } from '../../types/database';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

const SWIPE_THRESHOLD = 55;

function circularOffset(index: number, active: number, total: number) {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export const PortfolioPreview: React.FC = () => {
  const { projects } = useSite();
  const total = projects.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const isHeaderInView = useInView(headerRef, { once: true, amount: 0.35 });
  const isStageInView = useInView(sectionRef, { once: true, amount: 0.15 });
  const prefersReducedMotion = useReducedMotion();

  const next = useCallback(() => {
    if (total <= 1) return;
    setActive((prev) => (prev + 1) % total);
  }, [total]);

  const prev = useCallback(() => {
    if (total <= 1) return;
    setActive((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Keep active index valid if projects list changes
  useEffect(() => {
    if (active >= total && total > 0) {
      setActive(0);
    }
  }, [active, total]);

  // Comfortable autoplay interval; pauses on hover, interaction, modal open, or reduced motion
  useEffect(() => {
    if (paused || Boolean(selectedProject) || prefersReducedMotion || total <= 1) {
      return;
    }
    const id = window.setInterval(next, 5200);
    return () => window.clearInterval(id);
  }, [paused, selectedProject, prefersReducedMotion, total, next]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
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

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -SWIPE_THRESHOLD || info.velocity.x < -380) {
      setPaused(true);
      next();
    } else if (info.offset.x > SWIPE_THRESHOLD || info.velocity.x > 380) {
      setPaused(true);
      prev();
    }
  };

  const formatIndex = (num: number) => String(num + 1).padStart(2, '0');

  if (total === 0) return null;

  return (
    <section
      id="work"
      ref={sectionRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Selected Works portfolio showcase"
      className="relative py-24 sm:py-32 bg-white border-t border-b border-slate-200/80 overflow-x-clip focus:outline-none"
    >
      {/* Subtle Architectural Backdrop Line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-300/70 to-transparent"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div
          ref={headerRef}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 sm:mb-18"
        >
          <div className="max-w-2xl">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={isHeaderInView ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.48 }}
              className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.26em] text-[#EA580C] font-bold mb-4"
            >
              <span className="w-6 h-px bg-[#FF6B00]" />
              <span>Our Portfolio</span>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={isHeaderInView ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.58, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm font-display font-bold uppercase tracking-[0.22em] text-slate-400 mb-2"
            >
              Selected Works
            </motion.div>

            <motion.h2
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 24, clipPath: 'inset(0 0 100% 0)' }
              }
              animate={
                isHeaderInView
                  ? { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }
                  : undefined
              }
              transition={{ duration: 0.72, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.03]"
            >
              Ideas Into <span className="text-[#FF6B00]">Experiences.</span>
            </motion.h2>
          </div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={isHeaderInView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="max-w-md space-y-5"
          >
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Explore a selection of brands we&apos;ve partnered with, experiences we&apos;ve created, and digital solutions we&apos;ve brought to life.
            </p>

            {/* Desktop Top Navigation Controls */}
            <div className="flex items-center justify-between lg:justify-start gap-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPaused(true);
                    prev();
                  }}
                  aria-label="Previous project"
                  className="w-11 h-11 rounded-full border border-slate-300/90 bg-white text-slate-800 hover:border-[#FF6B00] hover:bg-[#FF6B00] hover:text-white transition-all duration-300 flex items-center justify-center shadow-sm"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaused(true);
                    next();
                  }}
                  aria-label="Next project"
                  className="w-11 h-11 rounded-full border border-slate-300/90 bg-white text-slate-800 hover:border-[#FF6B00] hover:bg-[#FF6B00] hover:text-white transition-all duration-300 flex items-center justify-center shadow-sm"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
                {!prefersReducedMotion && total > 1 && (
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
                    className="w-9 h-9 rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-colors flex items-center justify-center ml-1"
                  >
                    {paused ? (
                      <Play className="w-3.5 h-3.5 ml-0.5" />
                    ) : (
                      <Pause className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>

              <div className="font-display text-sm font-bold text-slate-900 tabular-nums tracking-wider pl-2 border-l border-slate-200">
                <span className="text-[#EA580C]">{formatIndex(active)}</span>
                <span className="text-slate-300 mx-1.5">/</span>
                <span className="text-slate-500">{formatIndex(total - 1)}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Cinematic Horizontal Overlapping Showcase Stage */}
      <div
        className="relative w-full overflow-x-clip py-4"
        style={{ perspective: '1600px' }}
      >
        <div className="relative mx-auto w-full max-w-[1440px] h-[490px] sm:h-[520px] lg:h-[540px] flex items-center justify-center">
          {projects.map((project, idx) => {
            const offset = circularOffset(idx, active, total);
            const absOffset = Math.abs(offset);
            const isActive = offset === 0;
            const isVisible = absOffset <= 2;

            if (!isVisible) return null;

            // Layered horizontal offsets with subtle depth & perspective
            const desktopX =
              offset === 0
                ? '0%'
                : offset === -1
                  ? '-78%'
                  : offset === 1
                    ? '78%'
                    : offset < 0
                      ? '-135%'
                      : '135%';

            const scale = isActive ? 1 : absOffset === 1 ? 0.86 : 0.74;
            const rotateY = isActive ? 0 : offset < 0 ? 7 : -7;
            const rotateZ = isActive ? 0 : offset < 0 ? -1.4 : 1.4;
            const opacity = isActive ? 1 : absOffset === 1 ? 0.62 : 0.2;
            const zIndex = isActive ? 30 : absOffset === 1 ? 20 : 10;

            const deliveredServices = (project.tags || []).slice(0, 3);

            return (
              <motion.article
                key={project.id}
                drag={isActive ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={isActive ? handleDragEnd : undefined}
                initial={
                  prefersReducedMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 36,
                        scale: 0.9,
                      }
                }
                animate={
                  isStageInView
                    ? {
                        x: desktopX,
                        scale,
                        rotateY: prefersReducedMotion ? 0 : rotateY,
                        rotateZ: prefersReducedMotion ? 0 : rotateZ,
                        opacity,
                        y: 0,
                      }
                    : undefined
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0.2 }
                    : {
                        type: 'spring',
                        stiffness: 150,
                        damping: 24,
                        mass: 0.9,
                        delay: isStageInView && absOffset === 0 ? 0 : 0.04,
                      }
                }
                style={{
                  zIndex,
                  transformStyle: 'preserve-3d',
                }}
                onClick={() => {
                  if (isActive) {
                    setSelectedProject(project);
                  } else {
                    setPaused(true);
                    setActive(idx);
                  }
                }}
                className={`group absolute w-[86vw] sm:w-[70vw] md:w-[64vw] lg:w-[62vw] max-w-[820px] rounded-2xl bg-white border overflow-hidden select-none ${
                  isActive
                    ? 'cursor-pointer border-slate-200/90 shadow-[0_32px_70px_-24px_rgba(15,23,42,0.22)] hover:-translate-y-1 transition-[box-shadow,transform] duration-500'
                    : 'cursor-pointer border-slate-200/70 shadow-[0_18px_40px_-20px_rgba(15,23,42,0.14)]'
                }`}
              >
                {/* Split Editorial Layout on Desktop, Stacked on Mobile */}
                <div className="grid grid-cols-1 md:grid-cols-12">
                  {/* Cover Image with Clip-Path Mask Reveal */}
                  <div className="relative md:col-span-7 aspect-[16/10] md:aspect-auto md:min-h-[430px] overflow-hidden bg-slate-100">
                    <motion.div
                      initial={
                        prefersReducedMotion
                          ? false
                          : { clipPath: 'inset(0 100% 0 0)' }
                      }
                      animate={
                        isStageInView
                          ? { clipPath: 'inset(0 0% 0 0)' }
                          : undefined
                      }
                      transition={{
                        duration: 0.85,
                        delay: isActive ? 0.08 : 0.18,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="w-full h-full relative"
                    >
                      <img
                        src={project.thumbnail_url}
                        alt={project.title}
                        draggable={false}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      {/* Subtle Cinematic Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
                    </motion.div>

                    {/* Top Minimal Category & Year */}
                    <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-3">
                      <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] px-3 py-1 rounded-full bg-white/95 text-slate-900 shadow-sm">
                        {project.category}
                      </span>
                      {project.year && (
                        <span className="text-[11px] font-bold tabular-nums px-2.5 py-1 rounded-full bg-slate-950/75 text-white">
                          {project.year}
                        </span>
                      )}
                    </div>

                    {/* Bottom Project Index Number */}
                    <div className="absolute bottom-4 left-5 font-display text-white/90 text-xs font-bold tracking-[0.22em]">
                      PROJECT {formatIndex(idx)}
                    </div>
                  </div>

                  {/* Editorial Project Details Column */}
                  <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-white">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#EA580C] mb-2">
                        {project.client}
                      </div>

                      <h3 className="font-display text-2xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight leading-[1.15] mb-3 group-hover:text-[#EA580C] transition-colors duration-300">
                        {project.title}
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {project.summary}
                      </p>

                      {deliveredServices.length > 0 && (
                        <div className="mt-6 pt-5 border-t border-slate-100">
                          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 mb-2.5">
                            Services Delivered
                          </div>
                          <ul className="space-y-1.5">
                            {deliveredServices.map((service, sIdx) => (
                              <li
                                key={sIdx}
                                className="flex items-center gap-2 text-xs font-medium text-slate-700"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00] shrink-0" />
                                <span>{service}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Bottom Action Row with Animated Circular Arrow */}
                    <div className="mt-7 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-900 group-hover:text-[#EA580C] transition-colors">
                        Explore Project
                      </span>
                      <span className="w-10 h-10 rounded-full border border-slate-300 text-slate-900 flex items-center justify-center transition-all duration-300 group-hover:bg-[#FF6B00] group-hover:border-[#FF6B00] group-hover:text-white group-hover:rotate-12">
                        <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Pagination Indicators & View Full Portfolio CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Animated Pagination Progress Bars */}
        <div
          className="flex items-center gap-2.5"
          role="tablist"
          aria-label="Choose featured project"
        >
          {projects.map((project, idx) => {
            const isCurrent = idx === active;
            return (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Show ${project.title}`}
                onClick={() => {
                  setPaused(true);
                  setActive(idx);
                }}
                className="group py-2 focus:outline-none"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-500 ${
                    isCurrent
                      ? 'w-12 bg-[#FF6B00]'
                      : 'w-5 bg-slate-200 group-hover:bg-slate-400'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <Button to="/portfolio" size="lg" variant="outline">
          <span>View All Projects</span>
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Project Detail Modal (preserves all existing case study fields) */}
      <Modal
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title}
        maxWidth="2xl"
      >
        {selectedProject && (
          <div className="space-y-6">
            <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-100">
              <img
                src={selectedProject.thumbnail_url}
                alt={selectedProject.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-500 block font-semibold">
                  Client
                </span>
                <span className="text-base font-bold text-slate-900">
                  {selectedProject.client}
                </span>
              </div>
              {selectedProject.year && (
                <div>
                  <span className="text-xs uppercase tracking-wider text-slate-500 block font-semibold">
                    Year
                  </span>
                  <span className="text-base font-bold text-slate-900">
                    {selectedProject.year}
                  </span>
                </div>
              )}
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-500 block font-semibold">
                  Category
                </span>
                <span className="text-base font-bold text-[#EA580C] uppercase">
                  {selectedProject.category}
                </span>
              </div>
            </div>

            {selectedProject.tags && selectedProject.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedProject.tags.map((tag, tIdx) => (
                  <span
                    key={tIdx}
                    className="text-xs font-medium text-slate-700 bg-slate-100 px-3 py-1 rounded-full border border-slate-200/80"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="space-y-4 text-sm text-slate-700">
              <div>
                <h4 className="text-slate-900 font-bold text-base mb-1">
                  Executive Summary
                </h4>
                <p className="leading-relaxed">{selectedProject.summary}</p>
              </div>

              {selectedProject.challenge && (
                <div>
                  <h4 className="text-slate-900 font-bold text-base mb-1">
                    The Strategic Challenge
                  </h4>
                  <p className="leading-relaxed">{selectedProject.challenge}</p>
                </div>
              )}

              {selectedProject.solution && (
                <div>
                  <h4 className="text-slate-900 font-bold text-base mb-1">
                    The Solution Engineered
                  </h4>
                  <p className="leading-relaxed">{selectedProject.solution}</p>
                </div>
              )}

              {selectedProject.results && (
                <div className="p-4 rounded-xl bg-orange-50 border border-orange-200">
                  <h4 className="text-[#EA580C] font-bold text-base mb-1 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FF6B00]" />
                    Project Outcome
                  </h4>
                  <p className="text-slate-800 leading-relaxed font-medium">
                    {selectedProject.results}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
              <Button
                onClick={() => setSelectedProject(null)}
                variant="outline"
                size="sm"
              >
                Close
              </Button>
              <Button to="/contact" variant="primary" size="sm">
                Start a Similar Project
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
};
