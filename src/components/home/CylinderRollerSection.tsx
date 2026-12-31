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
 * Buttery-smooth 3D Horizontal Cylinder / Drum-Roller scroll transition.
 * Continuous center hinge + silky spring damping = zero snapping or jitter.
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

  // Silky, damped spring for liquid-smooth drum rotation
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.55,
    restDelta: 0.0005,
  });

  // Continuous, smooth 3D horizontal cylinder rotation
  const rotateX = useTransform(
    smoothProgress,
    isHero ? [0, 0.35, 1] : [0, 0.32, 0.68, 1],
    isHero ? [0, 8, 30] : [-30, 0, 0, 30]
  );

  // Subtle depth curve as each section rolls onto / off the front face
  const scale = useTransform(
    smoothProgress,
    isHero ? [0, 0.4, 1] : [0, 0.3, 0.7, 1],
    isHero ? [1, 0.97, 0.88] : [0.88, 1, 1, 0.88]
  );

  const opacity = useTransform(
    smoothProgress,
    isHero ? [0, 0.6, 1] : [0, 0.16, 0.84, 1],
    isHero ? [1, 0.96, 0.62] : [0.55, 1, 1, 0.55]
  );

  // Soft curved drum edge shading
  const topShadowOpacity = useTransform(
    smoothProgress,
    isHero ? [0, 1] : [0, 0.3, 0.48],
    isHero ? [0, 0.28] : [0.38, 0, 0]
  );

  const bottomShadowOpacity = useTransform(
    smoothProgress,
    isHero ? [0, 0.5, 1] : [0.52, 0.7, 1],
    isHero ? [0, 0.14, 0.45] : [0, 0, 0.38]
  );

  const sheenOpacity = useTransform(
    smoothProgress,
    isHero ? [0, 0.45, 1] : [0, 0.25, 0.5, 0.75, 1],
    isHero ? [0, 0.18, 0] : [0.14, 0.22, 0, 0.22, 0.14]
  );

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      className={`relative w-full ${className}`}
      style={{ perspective: '1050px', overflowX: 'clip' }}
    >
      <motion.div
        style={{
          rotateX,
          scale,
          opacity,
          transformOrigin: '50% 50%',
          transformStyle: 'preserve-3d',
          backfaceVisibility: 'hidden',
          willChange: 'transform, opacity',
        }}
        className="relative w-full rounded-[4px] overflow-hidden shadow-[0_26px_70px_-20px_rgba(0,0,0,0.42)]"
      >
        {children}

        {/* Curved drum lighting */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: topShadowOpacity }}
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 via-black/20 to-transparent z-30"
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: bottomShadowOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/60 via-black/20 to-transparent z-30"
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: sheenOpacity }}
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-white/85 to-transparent z-30"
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
    stiffness: 160,
    damping: 28,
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
