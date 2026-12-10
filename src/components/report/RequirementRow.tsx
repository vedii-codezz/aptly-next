"use client";

import { motion, useReducedMotion } from "motion/react";
import type { OpportunityRequirement } from "@/types/opportunity";
import type { RequirementResumeTrace, ResumeSectionType } from "@/types/resume";
import type { RequirementTrace } from "@/types/trace";
import { importanceName, Receipt, StatusMark } from "./marks";
import { PARAPHRASE_LOCATION } from "@/lib/opportunity/fromExtraction";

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
}: {
  index?: number;
  requirement: OpportunityRequirement;
  trace?: RequirementTrace;
  resumeTrace?: RequirementResumeTrace;
}) {
  const quotes = resumeTrace?.resumeEvidenceLocations ?? [];
  const rule = trace?.decision.comparisonLogic || trace?.interpretation.normalizedRule;
  // Reduced motion: rows are simply there, not waiting to be scrolled into view.
  const reduce = useReducedMotion();

  return (
    <motion.li
      data-reveal="row"
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -20% 0px" }}
      variants={{
        hidden: { opacity: 0, x: -24 },
        // Rows already on screen together still arrive one by one.
        show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: Math.min(index, 5) * 0.07 } },
      }}
      className="grid gap-4 border-b border-rule py-8 md:grid-cols-[8.5rem_1fr] md:gap-8"
    >
      <div className="flex items-center gap-3 md:block">
        {/* The status mark "inks in" just after its row: pressed down from slightly large. */}
        <motion.span
          data-reveal="row"
          className="inline-block origin-left"
          variants={{
            hidden: { opacity: 0, scale: 1.4 },
            show: { opacity: 1, scale: 1, transition: { duration: 0.35, ease: [0.3, 1.4, 0.5, 1], delay: Math.min(index, 5) * 0.07 + 0.25 } },
          }}
        >
          <StatusMark status={requirement.status} />
        </motion.span>
        <p className="font-mono text-xs text-ink-2 md:mt-1">{importanceName[requirement.importance]}</p>
      </div>

      <div className="min-w-0">
        <h3 className="text-lg leading-snug font-medium">{requirement.title}</h3>

        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <Receipt label={requirement.sourceLocation === PARAPHRASE_LOCATION ? "Gemini’s paraphrase of the posting" : "from the posting"}>{requirement.sourceText}</Receipt>
          {quotes.length > 0 ? (
            <Receipt label={`from your resume · ${sectionName[quotes[0].sectionType]}`}>
              {quotes.slice(0, MAX_QUOTES).map((q, i) => (
                <span key={i} className={i > 0 ? "mt-2 block border-t border-dashed border-rule pt-2" : "block"}>
                  {q.snippet}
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
