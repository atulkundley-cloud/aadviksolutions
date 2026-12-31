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
 * Real 3D Horizontal Cylinder / Drum-Roller scroll transition.
 * Hinges dynamically: rolls IN from bottom edge (-36deg), flattens smoothly
 * at viewport center (0deg) for crisp reading/clicks, and rolls OVER the top (+36deg).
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
    stiffness: 170,
    damping: 26,
    mass: 0.35,
  });

  // Strong, unmistakable 3D horizontal drum rotation
  const rotateX = useTransform(
    smoothProgress,
    isHero ? [0, 0.35, 1] : [0, 0.34, 0.66, 1],
    isHero ? [0, 10, 38] : [-36, 0, 0, 36]
  );

  // Pull back slightly in depth as each face curves around the cylinder
  const scale = useTransform(
    smoothProgress,
    isHero ? [0, 0.4, 1] : [0, 0.32, 0.68, 1],
    isHero ? [1, 0.96, 0.84] : [0.85, 1, 1, 0.85]
  );

  const opacity = useTransform(
    smoothProgress,
    isHero ? [0, 0.6, 1] : [0, 0.16, 0.84, 1],
    isHero ? [1, 0.95, 0.55] : [0.45, 1, 1, 0.45]
  );

  // Switch hinge dynamically so the seam curves seamlessly like a real roller drum
  const transformOrigin = useTransform(
    smoothProgress,
    (v) => (v < 0.5 ? '50% 0%' : '50% 100%')
  );

  // Pronounced curved cylinder shadow along top/bottom rolling edges
  const topShadowOpacity = useTransform(
    smoothProgress,
    isHero ? [0, 1] : [0, 0.32, 0.48],
    isHero ? [0, 0.35] : [0.48, 0, 0]
  );

  const bottomShadowOpacity = useTransform(
    smoothProgress,
    isHero ? [0, 0.5, 1] : [0.52, 0.7, 1],
    isHero ? [0, 0.18, 0.55] : [0, 0, 0.48]
  );

  const sheenOpacity = useTransform(
    smoothProgress,
    isHero ? [0, 0.45, 1] : [0, 0.25, 0.5, 0.75, 1],
    isHero ? [0, 0.22, 0] : [0.18, 0.26, 0, 0.26, 0.18]
  );

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      className={`relative w-full ${className}`}
      style={{ perspective: '980px', overflowX: 'clip' }}
    >
      <motion.div
        style={{
          rotateX,
          scale,
          opacity,
          transformOrigin,
          transformStyle: 'preserve-3d',
          backfaceVisibility: 'hidden',
          willChange: 'transform, opacity',
        }}
        className="relative w-full rounded-[4px] overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)]"
      >
        {children}

        {/* Curved drum lighting */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: topShadowOpacity }}
          className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/70 via-black/25 to-transparent z-30"
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: bottomShadowOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/70 via-black/25 to-transparent z-30"
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: sheenOpacity }}
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-white/90 to-transparent z-30"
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
