"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

/** A thin gold rule pinned to the top of the viewport that tracks how far the reader has scrolled. */
export function ReadingProgress({ className = "" }: { className?: string }) {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 260, damping: 40, restDelta: 0.001 });
  const reduce = useReducedMotion();
  return (
    <motion.div
      data-progress
      aria-hidden
      className={`pointer-events-none fixed inset-x-0 top-0 z-40 h-[3px] origin-left bg-gold ${className}`}
      style={{ scaleX: reduce ? scrollYProgress : smooth }}
    />
  );
}
