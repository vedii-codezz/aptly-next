"use client";

import { useId, useState } from "react";
import { AnimatePresence } from "motion/react";
import { StatusMark } from "@/components/report/marks";
import { RequirementRow } from "@/components/report/RequirementRow";
import { Verdict } from "@/components/report/Verdict";
import { ScrollFrame } from "./ScrollFrame";
import type { Report } from "@/lib/report";
import type { RequirementStatus } from "@/types/opportunity";

const statusMeaning: Record<RequirementStatus, string> = {
  MATCHED: "Your resume shows it.",
  PARTIAL: "It's there, but thin.",
  FAILED: "Your resume or details contradict a rule.",
  UNKNOWN: "Not found. That's missing information, never a no.",
};
const order = ["MANDATORY", "PREFERRED", "BONUS", "INFORMATIONAL"];

/** The status key doubles as a filter for the sample report's rows below it. */
export function FilterableSample({ report }: { report: Pick<Report, "analysis" | "resumeFit" | "strategy" | "opportunity"> }) {
  const { analysis, resumeFit, strategy, opportunity } = report;
  const [filter, setFilter] = useState<RequirementStatus | null>(null);
  // Phones show the first rows until asked; the sample scrolls in its own frame from 768px up.
  const [expanded, setExpanded] = useState(false);
  const PHONE_ROWS = 3;
  const collapsed = !filter && !expanded;
  const listId = useId();
  const all = order.flatMap((i) => analysis.evaluatedRequirements.filter((r) => r.importance === i));
  const rows = filter ? all.filter((r) => r.status === filter) : all;
  const traceById = new Map(analysis.requirementTraces.map((t) => [t.requirementId, t]));
  const resumeById = new Map(resumeFit.traces.map((t) => [t.requirementId, t]));
  const count = (s: RequirementStatus) => all.filter((r) => r.status === s).length;

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="font-mono text-sm text-ink-2">Four statuses, nothing in between. Pick one to filter the sample.</h3>
        {filter && (
          <button type="button" onClick={() => setFilter(null)} className="link font-mono text-sm">
            Show all {all.length}
          </button>
        )}
      </div>
      <div role="group" aria-label="Filter the sample by status" className="mt-4 grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(statusMeaning) as RequirementStatus[]).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={filter === s}
            aria-controls={listId}
            onClick={() => setFilter((f) => (f === s ? null : s))}
            className="group relative grid min-w-0 content-start gap-1 bg-paper p-4 text-left transition-colors hover:bg-paper-2 aria-pressed:bg-paper-2"
          >
            <span className="flex items-baseline justify-between gap-2">
              <StatusMark status={s} />
              <span className="font-mono text-xs text-ink-2">{count(s)} in sample</span>
            </span>
            <span className="min-w-0 text-sm break-words text-ink-2">{statusMeaning[s]}</span>
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gold transition-transform group-aria-pressed:scale-x-100" />
          </button>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        {filter ? `Showing ${rows.length} of ${all.length} requirements.` : `Showing all ${all.length} requirements.`}
      </p>

      <div className="relative mt-8">
        <div data-parallax="behind" aria-hidden className="pointer-events-none absolute inset-0 translate-x-2.5 translate-y-2.5 bg-rule" />
        <div data-rise className="relative border border-ink bg-paper">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule px-5 py-3 font-mono text-xs text-ink-2 sm:px-8">
            <span>{opportunity.title}</span>
            <span>{opportunity.organization}</span>
          </div>
          <ScrollFrame label="Sample report">
            <Verdict analysis={analysis} strategy={strategy} />
            <h3 className="mt-14 font-mono text-sm text-ink-2">
              Requirement by requirement · {filter ? `${rows.length} of ${all.length}` : all.length}
              <span className="hidden lg:inline"> · hover, focus or tap a row to light up the words it matched</span>
              <span className="lg:hidden"> · tap a row to light up the words it matched</span>
            </h3>
            <ul id={listId} className="mt-2 border-t border-rule">
              <AnimatePresence initial={false}>
                {rows.map((r, i) => (
                  <RequirementRow key={r.id} interactive index={i} className={collapsed && i >= PHONE_ROWS ? "max-md:hidden" : ""} requirement={r} trace={traceById.get(r.id)} resumeTrace={resumeById.get(r.id)} />
                ))}
              </AnimatePresence>
            </ul>
            {collapsed && (
              <button type="button" onClick={() => {
                  setExpanded(true);
                  // The button goes away, so keep keyboard focus at the first row it revealed.
                  requestAnimationFrame(() => (document.getElementById(listId)?.children[PHONE_ROWS] as HTMLElement | undefined)?.focus());
                }} className="link mt-6 font-mono text-sm md:hidden">
                Show all {all.length} requirements
              </button>
            )}
            {rows.length === 0 && (
              <p className="border-b border-rule py-8 text-ink-2">Nothing in this sample failed. Answer &ldquo;No&rdquo; in the rules demo above to see one.</p>
            )}
          </ScrollFrame>
        </div>
      </div>
    </>
  );
}
