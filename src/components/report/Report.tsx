import type { Report as ReportData } from "@/lib/report";
import type { RequirementImportance } from "@/types/opportunity";
import { AtsIssues } from "./AtsIssues";
import { Fixes } from "./Fixes";
import { Gaps } from "./Gaps";
import { importanceName, ReportSection } from "./marks";
import { ReadingProgress } from "./ReadingProgress";
import { RequirementRow } from "./RequirementRow";
import { Verdict } from "./Verdict";

const importanceOrder: RequirementImportance[] = ["MANDATORY", "PREFERRED", "BONUS", "INFORMATIONAL"];

export function Report({ report, notice }: { report: ReportData; notice?: React.ReactNode }) {
  const { opportunity, analysis, resumeFit, ats, strategy } = report;
  const traceById = new Map(analysis.requirementTraces.map((t) => [t.requirementId, t]));
  const resumeById = new Map(resumeFit.traces.map((t) => [t.requirementId, t]));
  const meta = [opportunity.organization, opportunity.location, opportunity.type.toLowerCase()].filter(Boolean).join(" · ");

  return (
    <article className="mx-auto max-w-5xl px-5 pt-10 pb-24 sm:px-8 sm:pt-14">
      <ReadingProgress />
      {notice}
      <header>
        <p className="font-mono text-sm text-ink-2">
          Report · <time dateTime={report.createdAt}>{new Date(report.createdAt).toLocaleDateString("en", { dateStyle: "medium" })}</time>
        </p>
        <h1 className="mt-3 max-w-4xl font-serif text-5xl leading-[1.05] tracking-tight text-balance sm:text-6xl">{opportunity.title}</h1>
        <p className="mt-3 text-ink-2">{meta}</p>
      </header>

      <ReportSection id="verdict" number="01" title="Verdict">
        <Verdict analysis={analysis} strategy={strategy} />
      </ReportSection>

      <ReportSection
        id="requirements"
        number="02"
        title="Requirement by requirement"
        intro="Each line the posting asks for, next to the line in your resume that answers it. The rule engine decides every status. The AI only read the posting."
      >
        {importanceOrder.map((importance) => {
          const rows = analysis.evaluatedRequirements.filter((r) => r.importance === importance);
          if (!rows.length) return null;
          return (
            <div key={importance} className="mb-6">
              <h3 className="font-mono text-sm text-ink-2">
                {importanceName[importance]} · {rows.length}
              </h3>
              <ul className="border-t border-rule">
                {rows.map((r, i) => (
                  <RequirementRow key={r.id} index={i} requirement={r} trace={traceById.get(r.id)} resumeTrace={resumeById.get(r.id)} />
                ))}
              </ul>
            </div>
          );
        })}
      </ReportSection>

      <ReportSection id="gaps" number="03" title="Gaps">
        <Gaps gaps={analysis.gaps} />
      </ReportSection>

      <ReportSection id="ats" number="04" title="Applicant tracking" intro="What keyword screening software is likely to find in your resume for this posting.">
        <AtsIssues ats={ats} />
      </ReportSection>

      <ReportSection id="fixes" number="05" title="Resume fixes">
        <Fixes resumeFit={resumeFit} analysis={analysis} />
      </ReportSection>
    </article>
  );
}
