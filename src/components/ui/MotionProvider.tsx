"use client";

import { MotionConfig } from "motion/react";

/** reducedMotion="user" drops transform/layout animation for people who ask the OS for less motion. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
