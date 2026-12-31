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
 * Wraps a page section so scrolling gives it a smooth 3D horizontal
 * cylinder / drum-roller rotation around the X-axis.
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
    stiffness: 180,
    damping: 30,
    mass: 0.4,
  });

  // Gentle 3D horizontal drum curve: rolls in from bottom (-X), flat in middle, rolls out top (+X)
  const rotateX = useTransform(
    smoothProgress,
    isHero ? [0, 0.55, 1] : [0, 0.28, 0.72, 1],
    isHero ? [0, 4, 14] : [-14, 0, 0, 14]
  );

  const scale = useTransform(
    smoothProgress,
    isHero ? [0, 0.6, 1] : [0, 0.26, 0.74, 1],
    isHero ? [1, 0.99, 0.94] : [0.94, 1, 1, 0.94]
  );

  // Subtle curved shading along the edges of the cylinder face
  const topShadowOpacity = useTransform(
    smoothProgress,
    isHero ? [0, 1] : [0, 0.25, 0.5],
    isHero ? [0, 0.25] : [0.22, 0, 0]
  );

  const bottomShadowOpacity = useTransform(
    smoothProgress,
    isHero ? [0, 0.7, 1] : [0.5, 0.78, 1],
    isHero ? [0, 0.12, 0.35] : [0, 0, 0.28]
  );

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      className={`relative w-full ${className}`}
      style={{ perspective: '1600px', overflowX: 'clip' }}
    >
      <motion.div
        style={{
          rotateX,
          scale,
          transformOrigin: 'center center',
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
        className="relative w-full"
      >
        {children}

        {/* Subtle cylindrical drum edge shading (non-interactive) */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: topShadowOpacity }}
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-slate-950/55 to-transparent z-30"
        />
        <motion.div
          aria-hidden="true"
          style={{ opacity: bottomShadowOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/55 to-transparent z-30"
        />
      </motion.div>
    </div>
  );
};

/**
 * Thin orange scroll-drum progress bar pinned below the top viewport edge.
 */
export const CylinderScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#FF6B00] via-amber-400 to-[#EA580C] z-50 pointer-events-none"
    />
  );
};
