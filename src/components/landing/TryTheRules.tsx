"use client";

import { useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AvailabilityToggle } from "@/components/analyze/AvailabilityToggle";
import { StatusMark } from "@/components/report/marks";
import type { Availability } from "@/lib/details";
import { runRulesDemo } from "@/lib/rulesDemo";
import type { VerdictType } from "@/types/analysis";

const stampTone: Record<VerdictType, string> = {
  CAN_APPLY: "text-matched",
  POSSIBLY_ELIGIBLE: "text-partial",
  NOT_CURRENTLY_ELIGIBLE: "text-failed",
};

/** A live call into the real eligibility engine: change an answer, and the rules decide again. */
export function TryTheRules() {
  const [gpa, setGpa] = useState(8.6);
  const [onSite, setOnSite] = useState<Availability>("yes");
  const result = useMemo(() => runRulesDemo(gpa, onSite), [gpa, onSite]);
  const reduce = useReducedMotion();
  const gpaId = useId();
  const { verdict } = result;

  return (
    <div data-demo className="grid gap-8 border border-ink bg-paper p-5 sm:p-8 md:grid-cols-[0.9fr_1.1fr] md:gap-10">
      <div className="grid content-start gap-7">
        <AvailabilityToggle name="demo-onsite" legend="Can you work on-site in Bengaluru?" value={onSite} onChange={setOnSite} />
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor={gpaId} className="font-medium">CGPA</label>
            <output htmlFor={gpaId} className="font-mono text-sm">{gpa.toFixed(1)} / 10</output>
          </div>
          <p className="mt-0.5 text-sm text-ink-2">The posting asks for at least 8.0.</p>
          <input
            id={gpaId}
            type="range"
            min={6}
            max={10}
            step={0.1}
            value={gpa}
            onChange={(e) => setGpa(Number(e.target.value))}
            className="mt-3 w-full accent-[var(--accent-fill)]"
          />
        </div>
      </div>

      <div aria-live="polite" className="min-w-0">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={verdict.verdict}
            data-demo-stamp
            initial={reduce ? false : { opacity: 0, scale: 1.4, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: -3 }}
            exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.12 } }}
            transition={{ type: "spring", stiffness: 520, damping: 20 }}
            className={`inline-block border-[3px] border-double border-gold px-3 py-1.5 font-mono text-base font-medium tracking-wide uppercase ${stampTone[verdict.verdict]}`}
          >
            {verdict.badgeLabel}
          </motion.p>
        </AnimatePresence>
        <ul className="mt-5 border-t border-rule">
          {result.evaluatedRequirements.map((r) => (
            <li key={r.id} data-demo-row className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-rule py-2.5">
              <span className="text-sm">{r.title}</span>
              <motion.span
                key={r.status}
                initial={reduce ? false : { opacity: 0, scale: 1.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: [0.3, 1.4, 0.5, 1] }}
                className="inline-block origin-left"
              >
                <StatusMark status={r.status} />
              </motion.span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
