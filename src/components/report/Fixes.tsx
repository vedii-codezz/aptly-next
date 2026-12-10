import { isSkillRequirement } from "@/lib/eligibility/summary";
import type { AnalysisResult } from "@/types/analysis";
import type { ResumeFitAnalysis } from "@/types/resume";
import { Item, Stagger } from "@/components/ui/Reveal";
import { importanceName, Receipt } from "./marks";

export function Fixes({ resumeFit, analysis }: { resumeFit: ResumeFitAnalysis; analysis: AnalysisResult }) {
  const unmentioned = analysis.evaluatedRequirements.filter((r) => isSkillRequirement(r) && r.status === "UNKNOWN");
  const thin = resumeFit.inspectedBullets.filter((b) => b.quality !== "STRONG" && b.whatsMissing.length > 0);
  const unbacked = resumeFit.claimedEvidence.filter((c) => c.hasEvidenceWarning);
  const { disconnects } = resumeFit;

  if (!unmentioned.length && !thin.length && !unbacked.length && !disconnects.length) {
    return <p className="text-ink-2">Nothing specific to fix for this posting.</p>;
  }

  return (
    <div className="grid gap-12">
      {unmentioned.length > 0 && (
        <div>
          <h3 className="text-lg font-medium">Skills the posting asks for that your resume never mentions</h3>
          <p className="text-sm text-ink-2">Add it if you have it, with a project or job that shows it in use. If you don&apos;t, leave it off. These affect fit, never eligibility.</p>
          <Stagger as="ul" className="mt-4 divide-y divide-rule border-y border-rule">
            {unmentioned.map((r) => (
              <Item as="li" key={r.id} className="grid gap-2 py-5 md:grid-cols-[1fr_1fr] md:gap-8">
                <p>
                  <span className="font-medium">{r.title}</span>{" "}
                  <span className="font-mono text-xs text-ink-2">{importanceName[r.importance].toLowerCase()}</span>
                </p>
                <p className="text-sm text-ink-2">{r.sourceText}</p>
              </Item>
            ))}
          </Stagger>
        </div>
      )}

      {disconnects.length > 0 && (
        <div>
          <h3 className="text-lg font-medium">Say it on the page</h3>
          <p className="text-sm text-ink-2">You have the evidence, but the resume doesn&apos;t make it clear.</p>
          <Stagger as="ul" className="mt-4 divide-y divide-rule border-y border-rule">
            {disconnects.map((d) => (
              <Item as="li" key={d.id} className="grid gap-2 py-5 md:grid-cols-[1fr_1fr] md:gap-8">
                <p className="font-medium">{d.requirementTitle}</p>
                <p className="text-sm">{d.howToFix}</p>
              </Item>
            ))}
          </Stagger>
        </div>
      )}

      {thin.length > 0 && (
        <div>
          <h3 className="text-lg font-medium">Bullets that undersell the work</h3>
          <p className="text-sm text-ink-2">Rewrite these yourself, with your own real numbers. Aptly won&apos;t invent results for you.</p>
          <Stagger as="ul" className="mt-4 grid gap-6">
            {thin.map((b) => (
              <Item as="li" key={b.id} className="grid gap-3 md:grid-cols-[1fr_1fr] md:gap-8">
                <Receipt label={`your bullet${b.projectNameOrContext ? ` · ${b.projectNameOrContext}` : ""}`}>{b.rawText}</Receipt>
                <div className="text-sm">
                  <ul className="list-disc space-y-1 pl-5">
                    {b.whatsMissing.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                  <p className="mt-3 font-mono text-xs text-ink-2">
                    <span className="text-ink">shape</span> {b.recommendedFormula}
                  </p>
                </div>
              </Item>
            ))}
          </Stagger>
        </div>
      )}

      {unbacked.length > 0 && (
        <div>
          <h3 className="text-lg font-medium">Skills listed without proof</h3>
          <p className="text-sm text-ink-2">Named on the resume, but no project or job shows them in use.</p>
          <Stagger as="ul" className="mt-4 divide-y divide-rule border-y border-rule">
            {unbacked.map((c) => (
              <Item as="li" key={c.skill} className="grid gap-2 py-5 md:grid-cols-[1fr_1fr] md:gap-8">
                <p className="font-medium">{c.skill}</p>
                <p className="text-sm text-ink-2">{c.warningMessage}</p>
              </Item>
            ))}
          </Stagger>
        </div>
      )}
    </div>
  );
}
