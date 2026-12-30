import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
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
const AUTOPLAY_INTERVAL_MS = 7000;

export const PortfolioPreview: React.FC = () => {
  const { projects } = useSite();
  const total = projects.length;
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const isHeaderInView = useInView(headerRef, { once: true, amount: 0.35 });
  const prefersReducedMotion = useReducedMotion();

  const next = useCallback(() => {
    if (total <= 1) return;
    setDirection(1);
    setActive((prev) => (prev + 1) % total);
  }, [total]);

  const prev = useCallback(() => {
    if (total <= 1) return;
    setDirection(-1);
    setActive((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goTo = useCallback(
    (idx: number) => {
      if (idx === active || total <= 1) return;
      setDirection(idx > active ? 1 : -1);
      setActive(idx);
    },
    [active, total]
  );

  // Keep active index valid if projects list changes
  useEffect(() => {
    if (active >= total && total > 0) {
      setActive(0);
    }
  }, [active, total]);

  // Comfortable 7s autoplay; pauses on hover, manual interaction, modal open, or reduced motion
  useEffect(() => {
    if (paused || Boolean(selectedProject) || prefersReducedMotion || total <= 1) {
      return;
    }
    const id = window.setInterval(next, AUTOPLAY_INTERVAL_MS);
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

  const activeProject = projects[active] || projects[0];
  const prevIndex = (active - 1 + total) % total;
  const nextIndex = (active + 1) % total;
  const prevProject = total > 1 ? projects[prevIndex] : null;
  const nextProject = total > 2 ? projects[nextIndex] : null;
  const deliveredServices = (activeProject.tags || []).slice(0, 3);

  const slideOffset = prefersReducedMotion ? 0 : direction * 36;

  return (
    <section
      id="work"
      ref={sectionRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Selected Works portfolio showcase"
      className="relative py-12 sm:py-16 bg-[#FAFAFA] border-t border-b border-slate-200/80 overflow-x-clip focus:outline-none"
    >
      {/* Compact Editorial Header */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          ref={headerRef}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7 sm:mb-8"
        >
          <div className="max-w-xl">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={isHeaderInView ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.45 }}
              className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500 mb-1.5"
            >
              Selected Works
            </motion.div>

            <motion.h2
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={isHeaderInView ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.58, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-2xl sm:text-3xl lg:text-[38px] font-extrabold tracking-tight text-slate-900 leading-[1.08]"
            >
              Ideas Into <span className="text-[#FF6B00]">Experiences.</span>
            </motion.h2>
          </div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={isHeaderInView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="max-w-sm space-y-2.5"
          >
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Explore a selection of brands we&apos;ve partnered with, experiences we&apos;ve created, and digital solutions we&apos;ve brought to life.
            </p>

            {/* Navigation Controls & Project Counter */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPaused(true);
                  prev();
                }}
                aria-label="Previous project"
                className="w-9 h-9 rounded-full border border-slate-300 bg-white text-slate-800 hover:border-[#FF6B00] hover:bg-[#FF6B00] hover:text-white transition-colors duration-250 flex items-center justify-center"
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
                className="w-9 h-9 rounded-full border border-slate-300 bg-white text-slate-800 hover:border-[#FF6B00] hover:bg-[#FF6B00] hover:text-white transition-colors duration-250 flex items-center justify-center"
              >
                <ArrowRight className="w-4 h-4" />
              </button>

              {!prefersReducedMotion && total > 1 && (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
                  className="w-9 h-9 rounded-full border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-colors flex items-center justify-center ml-1"
                >
                  {paused ? (
                    <Play className="w-3.5 h-3.5 ml-0.5" />
                  ) : (
                    <Pause className="w-3.5 h-3.5" />
                  )}
                </button>
              )}

              <div className="ml-2 pl-3 border-l border-slate-200 font-display text-sm font-bold tabular-nums tracking-wider flex items-center overflow-hidden h-5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={active}
                    initial={prefersReducedMotion ? false : { y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={prefersReducedMotion ? undefined : { y: -10, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="text-[#EA580C] inline-block"
                  >
                    {formatIndex(active)}
                  </motion.span>
                </AnimatePresence>
                <span className="text-slate-300 mx-1.5">/</span>
                <span className="text-slate-500">{formatIndex(total - 1)}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Showcase Stage with Two Minimal Edge Image Previews */}
      <div className="relative w-full overflow-x-clip py-2">
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center">
          {/* Left Subtle Background Preview (image only, zero text clutter) */}
          {prevProject && (
            <button
              type="button"
              onClick={() => {
                setPaused(true);
                prev();
              }}
              aria-label={`View previous project: ${prevProject.title}`}
              className="hidden md:block absolute left-0 xl:left-4 top-1/2 -translate-y-1/2 w-[16%] lg:w-[20%] max-w-[220px] h-[220px] lg:h-[260px] rounded-[14px] overflow-hidden border border-slate-200/70 bg-slate-100 opacity-35 hover:opacity-60 transition-all duration-500 -translate-x-1/3 lg:-translate-x-1/4 z-0 group focus:outline-none"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={`prev-${prevProject.id}`}
                  src={prevProject.thumbnail_url}
                  alt={prevProject.title}
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="w-full h-full object-cover grayscale-[25%] blur-[1px] group-hover:blur-0 group-hover:grayscale-0 transition-all duration-500"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-r from-[#FAFAFA]/40 via-transparent to-[#FAFAFA]/75 pointer-events-none" />
            </button>
          )}

          {/* Primary Unified Two-Column Editorial Showcase Card */}
          <div className="relative z-10 w-full max-w-[820px] mx-auto">
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={activeProject.id}
                drag={total > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.14}
                onDragEnd={handleDragEnd}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: slideOffset, scale: 0.985 }
                }
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: -slideOffset, scale: 0.985 }
                }
                transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setSelectedProject(activeProject)}
                className="group cursor-pointer rounded-[16px] bg-white border border-slate-200/90 shadow-[0_20px_48px_-22px_rgba(15,23,42,0.16)] overflow-hidden flex flex-col md:flex-row min-h-[300px] lg:min-h-[330px]"
              >
                {/* LEFT – 55% Full-Height Project Cover Image */}
                <div className="relative w-full md:w-[55%] aspect-[16/10] md:aspect-auto bg-slate-100 overflow-hidden shrink-0">
                  <motion.img
                    src={activeProject.thumbnail_url}
                    alt={activeProject.title}
                    draggable={false}
                    initial={prefersReducedMotion ? false : { scale: 1.04, opacity: 0.85 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-slate-950/15 pointer-events-none" />

                  {/* Category Badge Top-Left */}
                  <span className="absolute top-4 left-4 text-[10.5px] font-bold uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-white/95 text-slate-900 shadow-sm">
                    {activeProject.category}
                  </span>

                  {/* Year Badge Top-Right (only if available) */}
                  {activeProject.year && (
                    <span className="absolute top-4 right-4 text-[11px] font-bold tabular-nums px-2.5 py-1 rounded-full bg-slate-900/80 text-white">
                      {activeProject.year}
                    </span>
                  )}

                  {/* Project Index Bottom-Left */}
                  <span className="absolute bottom-4 left-4 font-display text-[11px] font-bold uppercase tracking-[0.2em] text-white/95 drop-shadow-sm">
                    Project {formatIndex(active)}
                  </span>
                </div>

                {/* RIGHT – 45% Structured Editorial Details */}
                <div className="w-full md:w-[45%] p-5 sm:p-6 lg:p-7 flex flex-col justify-between bg-white">
                  <div>
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.08 }}
                      className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#EA580C] mb-1.5"
                    >
                      {activeProject.client}
                    </motion.div>

                    <motion.h3
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.38, delay: 0.12 }}
                      className="font-display text-xl lg:text-[22px] font-extrabold text-slate-900 tracking-tight leading-[1.18] mb-2 group-hover:text-[#EA580C] transition-colors duration-250"
                    >
                      {activeProject.title}
                    </motion.h3>

                    <motion.p
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.38, delay: 0.16 }}
                      className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-2"
                    >
                      {activeProject.summary}
                    </motion.p>

                    {deliveredServices.length > 0 && (
                      <div className="mt-4 pt-3.5 border-t border-slate-100">
                        <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 mb-2">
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

                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-900 group-hover:text-[#EA580C] transition-colors">
                      Explore Project
                    </span>
                    <span className="w-8 h-8 rounded-full border border-slate-300 text-slate-900 flex items-center justify-center transition-all duration-300 group-hover:bg-[#FF6B00] group-hover:border-[#FF6B00] group-hover:text-white">
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          {/* Right Subtle Background Preview (image only, zero text clutter) */}
          {nextProject && (
            <button
              type="button"
              onClick={() => {
                setPaused(true);
                next();
              }}
              aria-label={`View next project: ${nextProject.title}`}
              className="hidden md:block absolute right-0 xl:right-4 top-1/2 -translate-y-1/2 w-[16%] lg:w-[20%] max-w-[220px] h-[220px] lg:h-[260px] rounded-[14px] overflow-hidden border border-slate-200/70 bg-slate-100 opacity-35 hover:opacity-60 transition-all duration-500 translate-x-1/3 lg:translate-x-1/4 z-0 group focus:outline-none"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={`next-${nextProject.id}`}
                  src={nextProject.thumbnail_url}
                  alt={nextProject.title}
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="w-full h-full object-cover grayscale-[25%] blur-[1px] group-hover:blur-0 group-hover:grayscale-0 transition-all duration-500"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-l from-[#FAFAFA]/40 via-transparent to-[#FAFAFA]/75 pointer-events-none" />
            </button>
          )}
        </div>
      </div>

      {/* Pagination Indicators & View All Projects Link */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div
          className="flex items-center gap-2"
          role="tablist"
          aria-label="Select project slide"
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
                  goTo(idx);
                }}
                className="py-2 focus:outline-none"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-400 ${
                    isCurrent
                      ? 'w-10 bg-[#FF6B00]'
                      : 'w-4 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <Button to="/portfolio" size="md" variant="outline">
          <span>View All Projects</span>
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Case Study Detail Modal */}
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

            <div className="pt-4 flex flex-wrap justify-end gap-3 border-t border-slate-100">
              <Button
                onClick={() => setSelectedProject(null)}
                variant="outline"
                size="sm"
              >
                Close
              </Button>
              <Button
                to={`/portfolio/${selectedProject.slug}`}
                onClick={() => setSelectedProject(null)}
                variant="outline"
                size="sm"
              >
                Full Case Study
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
