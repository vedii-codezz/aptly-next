"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { OpportunityRequirement } from "@/types/opportunity";
import type { RequirementResumeTrace, ResumeSectionType } from "@/types/resume";
import type { RequirementTrace } from "@/types/trace";
import { importanceName, Receipt, StatusMark } from "./marks";
import { PARAPHRASE_LOCATION } from "@/lib/opportunity/fromExtraction";
import { requirementTerms, splitByTerms } from "@/lib/highlight";

const sectionName: Record<ResumeSectionType, string> = {
  SUMMARY: "summary",
  EDUCATION: "education",
  SKILLS: "skills",
  PROJECTS: "projects",
  EXPERIENCE: "experience",
  ACHIEVEMENTS: "achievements",
  CERTIFICATIONS: "certifications",
  LINKS: "links",
  OTHER: "resume",
};

const MAX_QUOTES = 2;

export function RequirementRow({
  requirement,
  trace,
  resumeTrace,
  index = 0,
  interactive = false,
  className = "",
}: {
  className?: string;
  index?: number;
  /** Landing sample only: a gold connector between the two quotes, word highlights on hover, focus or tap, and filter-friendly layout. */
  interactive?: boolean;
  requirement: OpportunityRequirement;
  trace?: RequirementTrace;
  resumeTrace?: RequirementResumeTrace;
}) {
  const quotes = resumeTrace?.resumeEvidenceLocations ?? [];
  const rule = trace?.decision.comparisonLogic || trace?.interpretation.normalizedRule;
  // Reduced motion: rows are simply there, not waiting to be scrolled into view.
  const reduce = useReducedMotion();
  const [active, setActive] = useState(false);
  const terms = interactive ? requirementTerms(requirement) : [];
  const delay = Math.min(index, 5) * 0.07;

  return (
    <motion.li
      data-reveal="row"
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -20% 0px" }}
      layout={interactive ? "position" : undefined}
      exit={interactive && !reduce ? { opacity: 0, transition: { duration: 0.15 } } : undefined}
      {...(interactive && { "data-row": "", "data-active": active ? "" : undefined, tabIndex: 0, onClick: () => setActive((a) => !a) })}
      variants={{
        hidden: { opacity: 0, x: -24 },
        // Rows already on screen together still arrive one by one.
        show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1], delay } },
      }}
      className={`grid gap-4 border-b border-rule py-8 md:grid-cols-[8.5rem_1fr] md:gap-8 ${className}`}
    >
      <div className="flex items-center gap-3 md:block">
        {/* The status mark "inks in" just after its row: pressed down from slightly large. */}
        <motion.span
          data-reveal="row"
          className="inline-block origin-left"
          variants={{
            hidden: { opacity: 0, scale: 1.4 },
            show: { opacity: 1, scale: 1, transition: { duration: 0.35, ease: [0.3, 1.4, 0.5, 1], delay: delay + 0.25 } },
          }}
        >
          <StatusMark status={requirement.status} />
        </motion.span>
        <p className="font-mono text-xs text-ink-2 md:mt-1">{importanceName[requirement.importance]}</p>
      </div>

      <div className="min-w-0">
        <h3 className="text-lg leading-snug font-medium">{requirement.title}</h3>

        <div className={`mt-4 grid ${interactive ? "lg:grid-cols-[1fr_2.5rem_1fr]" : "gap-3 lg:grid-cols-2"}`}>
          <Receipt label={requirement.sourceLocation === PARAPHRASE_LOCATION ? "Gemini’s paraphrase of the posting" : "from the posting"}>{requirement.sourceText}</Receipt>
          {interactive && (
            // Posting quote → resume quote: a thin gold line drawn as the row arrives (down when stacked, across side by side).
            <span aria-hidden className="relative h-6 lg:h-auto">
              {quotes.length > 0 && (
                <motion.span
                  data-reveal="row"
                  variants={{ hidden: { opacity: 0, scale: 0 }, show: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: "easeOut", delay: delay + 0.35 } } }}
                  className="absolute top-1 bottom-1 left-6 w-0.5 origin-top bg-gold lg:top-1/2 lg:right-1 lg:bottom-auto lg:left-1 lg:h-0.5 lg:w-auto lg:origin-left"
                >
                  <span className="absolute -top-1 -left-[3px] size-2 rounded-full bg-gold lg:-top-[3px] lg:-left-1" />
                  <span className="absolute -bottom-1 -left-[3px] size-2 rounded-full bg-gold lg:-top-[3px] lg:-right-1 lg:bottom-auto lg:left-auto" />
                </motion.span>
              )}
            </span>
          )}
          {quotes.length > 0 ? (
            <Receipt label={`from your resume · ${sectionName[quotes[0].sectionType]}`}>
              {quotes.slice(0, MAX_QUOTES).map((q, i) => (
                <span key={i} className={i > 0 ? "mt-2 block border-t border-dashed border-rule pt-2" : "block"}>
                  {interactive ? splitByTerms(q.snippet, terms).map((p, k) => (p.hit ? <span key={k} className="hit">{p.text}</span> : p.text)) : q.snippet}
                </span>
              ))}
              {quotes.length > MAX_QUOTES && (
                <span className="mt-2 block text-xs text-ink-2">
                  and {quotes.length - MAX_QUOTES} more {quotes.length - MAX_QUOTES === 1 ? "line" : "lines"}
                </span>
              )}
            </Receipt>
          ) : (
            <Receipt label="from your resume" muted>
              No line in your resume addresses this.
            </Receipt>
          )}
        </div>

        <p className="mt-4 max-w-2xl text-ink-2">{requirement.reasoning}</p>
        {rule && (
          <p className="mt-2 font-mono text-xs break-words text-ink-2">
            <span className="text-ink">rule</span> {rule}
          </p>
        )}
      </div>
    </motion.li>
  );
}
