import type { RequirementImportance, RequirementStatus } from "@/types/opportunity";

export const importanceName: Record<RequirementImportance, string> = {
  MANDATORY: "Required",
  PREFERRED: "Preferred",
  BONUS: "Bonus",
  INFORMATIONAL: "For information",
};

export const statusText: Record<RequirementStatus, string> = {
  MATCHED: "text-matched",
  PARTIAL: "text-partial",
  FAILED: "text-failed",
  UNKNOWN: "text-unknown",
};

const statusLabel: Record<RequirementStatus, string> = {
  MATCHED: "Matched",
  PARTIAL: "Partial",
  FAILED: "Failed",
  UNKNOWN: "Unknown",
};

/** Shape differs per status so the meaning never rests on color alone. */
export function StatusGlyph({ status, className = "size-4" }: { status: RequirementStatus; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {status === "MATCHED" && <path d="M3 8.5 6.5 12 13 4.5" />}
      {status === "PARTIAL" && (
        <>
          <circle cx="8" cy="8" r="5.5" />
          <path d="M8 2.5a5.5 5.5 0 0 1 0 11Z" fill="currentColor" stroke="none" />
        </>
      )}
      {status === "FAILED" && <path d="M4 4l8 8M12 4l-8 8" />}
      {status === "UNKNOWN" && (
        <>
          <path d="M5.8 6a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.5v.4" />
          <circle cx="8" cy="12.6" r=".5" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export function StatusMark({ status }: { status: RequirementStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-sm font-medium ${statusText[status]}`}>
      <StatusGlyph status={status} />
      {statusLabel[status]}
    </span>
  );
}

/** A quoted line, set like a printed receipt. `label` names where the words came from. */
export function Receipt({ label, children, muted = false }: { label: string; children: React.ReactNode; muted?: boolean }) {
  return (
    <figure className="min-w-0 border border-dashed border-rule bg-paper-2 px-4 py-3">
      <figcaption className="mb-1.5 font-mono text-[11px] text-ink-2">{label}</figcaption>
      <blockquote className={`font-mono text-[13px] leading-relaxed break-words ${muted ? "text-ink-2 italic" : "text-ink"}`}>{children}</blockquote>
    </figure>
  );
}

export function ReportSection({ id, number, title, intro, children }: { id: string; number: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-20 border-t border-ink pt-6 first:mt-0">
      <div className="flex items-baseline gap-4">
        <span aria-hidden className="font-mono text-sm text-ink-2">{number}</span>
        <h2 id={id} className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
          {title}
        </h2>
      </div>
      {intro && <p className="mt-3 max-w-2xl text-ink-2">{intro}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}
