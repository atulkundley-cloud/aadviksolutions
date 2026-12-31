import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

interface CylinderRollerSectionProps {
  children: React.ReactNode;
  /** Keep hero flat at scroll 0 so initial load feels crisp and immediate */
  isHero?: boolean;
  className?: string;
}

/**
 * Wraps a page section so scrolling gives it a smooth, cinematic 3D
 * horizontal cylinder / drum-roller transition with subtle depth shading
 * and parallax drift. Pure GPU transform/opacity — zero scroll hijacking.
 */
export const CylinderRollerSection: React.FC<CylinderRollerSectionProps> = ({
  children,
  isHero = false,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: isHero ? ['start start', 'end start'] : ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 28,
    mass: 0.45,
  });

  // Cinematic 3D drum roll around horizontal X-axis
  const rotateX = useTransform(
    smoothProgress,
    isHero ? [0, 0.55, 1] : [0, 0.24, 0.76, 1],
    isHero ? [0, 3.5, 11] : [-11, 0, 0, 11]
  );

  // Subtle depth scaling so sections recede slightly as they curve away
  const scale = useTransform(
    smoothProgress,
    isHero ? [0, 0.6, 1] : [0, 0.22, 0.78, 1],
    isHero ? [1, 0.992, 0.955] : [0.955, 1, 1, 0.955]
  );

  // Gentle vertical parallax glide for natural momentum
  const y = useTransform(
    smoothProgress,
    isHero ? [0, 1] : [0, 0.5, 1],
    isHero ? [0, 32] : [26, 0, -26]
  );

  // Soft curved drum edge shading
  const topShadowOpacity = useTransform(
    smoothProgress,
    isHero ? [0, 1] : [0, 0.24, 0.45],
    isHero ? [0, 0.22] : [0.22, 0, 0]
  );

  const bottomShadowOpacity = useTransform(
    smoothProgress,
    isHero ? [0, 0.65, 1] : [0.55, 0.78, 1],
    isHero ? [0, 0.1, 0.32] : [0, 0, 0.26]
  );

  // Delicate highlight sheen near the crest of the curve
  const sheenOpacity = useTransform(
    smoothProgress,
    isHero ? [0, 0.4, 1] : [0, 0.22, 0.5, 0.78, 1],
    isHero ? [0, 0.08, 0] : [0.06, 0.12, 0, 0.12, 0.06]
  );

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      className={`relative w-full ${className}`}
      style={{ perspective: '1700px', overflowX: 'clip' }}
    >
      <motion.div
        style={{
          rotateX,
          scale,
          y,
          transformOrigin: 'center center',
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
        className="relative w-full"
      >
        {children}

        {/* Subtle cylindrical drum edge shading & crest sheen */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: topShadowOpacity }}
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-slate-950/55 to-transparent z-30"
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: bottomShadowOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/55 to-transparent z-30"
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: sheenOpacity }}
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent z-30"
        />
      </motion.div>
    </div>
  );
};

/**
 * Thin orange scroll-drum progress bar pinned at the top edge across the whole site.
 */
export const CylinderScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#FF6B00] via-amber-400 to-[#EA580C] shadow-[0_0_10px_rgba(255,107,0,0.45)] z-50 pointer-events-none"
    />
  );
};

/**
 * Subtle page-enter cinematic reveal (fade + gentle lift) used sitewide on route changes.
 */
export const CinematicPageReveal: React.FC<{
  children: React.ReactNode;
  routeKey: string;
}> = ({ children, routeKey }) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
};
