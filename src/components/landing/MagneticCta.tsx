"use client";

import Link from "next/link";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { primaryButton } from "@/components/ui/styles";

const PULL = 0.25;
const MAX = 8;

/** The primary button leans toward a nearby mouse (desktop only) and presses down like a stamp when clicked. */
export function MagneticCta({ href, children }: { href: string; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 300, damping: 20 });
  const y = useSpring(useMotionValue(0), { stiffness: 300, damping: 20 });
  const clamp = (v: number) => Math.max(-MAX, Math.min(MAX, v));

  const move = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (reduce || e.pointerType !== "mouse" || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set(clamp((e.clientX - r.left - r.width / 2) * PULL));
    y.set(clamp((e.clientY - r.top - r.height / 2) * PULL));
  };
  const reset = () => { x.set(0); y.set(0); };

  return (
    // A padded zone around the button so the pull starts just before the pointer reaches it.
    <span data-magnetic onPointerMove={move} onPointerLeave={reset} className="-m-4 inline-block p-4">
      <motion.span className="inline-block" style={{ x, y }} whileTap={reduce ? undefined : { scale: 0.93, rotate: -1.5 }} transition={{ type: "spring", stiffness: 700, damping: 18 }}>
        <Link href={href} className={primaryButton}>{children}</Link>
      </motion.span>
    </span>
  );
}
