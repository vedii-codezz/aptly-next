"use client";

import { motion, useReducedMotion } from "motion/react";
import type { AnalysisResult, VerdictType } from "@/types/analysis";
import type { StrategyPlan } from "@/types/improvement";
import { StatusGlyph, statusText } from "./marks";

const stampTone: Record<VerdictType, string> = {
  CAN_APPLY: "text-matched",
  POSSIBLY_ELIGIBLE: "text-partial",
  NOT_CURRENTLY_ELIGIBLE: "text-failed",
};

export function Verdict({ analysis, strategy }: { analysis: AnalysisResult; strategy: StrategyPlan }) {
  const { verdict, evaluatedRequirements } = analysis;
  const { stats } = verdict;
  const reduce = useReducedMotion();

  return (
    <div>
      <div className="grid gap-8 md:grid-cols-[auto_1fr] md:items-center md:gap-12">
        {/* At mid-screen the stamp thuds down, oversized and twisted, then pressed flat at a slight tilt, and its ink spreads and fades. */}
        <div className={`relative justify-self-start ${stampTone[verdict.verdict]}`}>
          {/* Always rendered so server and browser agree; reduced motion just never plays it. */}
          <motion.span
            aria-hidden
            data-ink
            initial={{ opacity: 0, scale: 0.6 }}
            whileInView={reduce ? undefined : { opacity: [0, 0.3, 0], scale: [0.6, 1.15, 1.3] }}
            viewport={{ once: true, margin: "0px 0px -50% 0px" }}
            transition={{ duration: 0.9, times: [0, 0.25, 1], ease: "easeOut", delay: 0.22 }}
            className="pointer-events-none absolute -inset-4 rounded-[45%] bg-[radial-gradient(closest-side,currentColor,transparent)]"
          />
          <motion.p
            data-reveal="stamp"
            initial={reduce ? false : { opacity: 0, scale: 1.6, rotate: -14 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -4 }}
            viewport={{ once: true, margin: "0px 0px -50% 0px" }}
            transition={{ type: "spring", stiffness: 520, damping: 18, mass: 1.1, delay: 0.1 }}
            className="relative border-[4px] border-double border-gold px-5 py-3 font-mono text-xl font-medium tracking-wide uppercase sm:text-2xl"
          >
            {verdict.badgeLabel}
          </motion.p>
        </div>
        <div>
          <p className="font-serif text-3xl leading-tight sm:text-4xl">{verdict.headline}</p>
          <p className="mt-3 text-ink-2">{verdict.eligibilitySummary}</p>
        </div>
      </div>

      <div className="mt-10">
        <ol aria-hidden className="flex flex-wrap gap-1.5">
          {evaluatedRequirements.map((r) => (
            <li key={r.id} className={`grid size-8 place-items-center border border-current ${statusText[r.status]}`}>
              <StatusGlyph status={r.status} />
            </li>
          ))}
        </ol>
        <p className="mt-3 font-mono text-sm text-ink-2">
          {stats.total} requirements: {stats.matched} matched, {stats.partial} partial, {stats.failed} failed, {stats.unknown} unknown.
        </p>
      </div>

      <div className="mt-10 border-l-2 border-ink pl-5">
        <p className="font-mono text-sm text-ink-2">Next move</p>
        <p className="mt-1 text-lg font-medium">{strategy.applyDecision.headline}</p>
        {strategy.applyDecision.reasoning !== verdict.eligibilitySummary && (
          <p className="mt-1 max-w-2xl text-ink-2">{strategy.applyDecision.reasoning}</p>
        )}
      </div>
    </div>
  );
}
