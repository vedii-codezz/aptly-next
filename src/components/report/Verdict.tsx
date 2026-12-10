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
        <motion.p
          data-reveal
          initial={reduce ? false : { opacity: 0, scale: 1.7, rotate: -12 }}
          animate={{ opacity: 1, scale: 1, rotate: -4 }}
          transition={{ type: "spring", stiffness: 420, damping: 20, mass: 0.9, delay: 0.2 }}
          className={`justify-self-start border-[3px] border-double border-current px-5 py-3 font-mono text-xl font-medium tracking-wide uppercase sm:text-2xl ${stampTone[verdict.verdict]}`}
        >
          {verdict.badgeLabel}
        </motion.p>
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
