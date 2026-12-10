"use client";

import { motion, type Variants } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

const group: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item: Variants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } } };

const tags = { div: motion.div, ul: motion.ul, ol: motion.ol, dl: motion.dl, li: motion.li };
type Tag = keyof typeof tags;

/**
 * A group that fades and rises into view once, at ~80% of the viewport, staggering its <Item>s.
 * `data-reveal="row"` lets the reduced-motion, no-JS and print CSS show items in their final state.
 */
export function Stagger({ as = "div", className, children }: { as?: Tag; className?: string; children: React.ReactNode }) {
  const Tag = tags[as];
  return (
    <Tag className={className} variants={group} initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -20% 0px" }}>
      {children}
    </Tag>
  );
}

export function Item({ as = "div", className, children }: { as?: Tag; className?: string; children: React.ReactNode }) {
  const Tag = tags[as];
  return (
    <Tag data-reveal="row" className={className} variants={item}>
      {children}
    </Tag>
  );
}
