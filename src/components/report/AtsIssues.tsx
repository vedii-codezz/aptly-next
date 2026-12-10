import type { ATSAnalysisResult, ATSTermImportance } from "@/types/ats";

const termWeight: Record<ATSTermImportance, string> = {
  REQUIRED: "required",
  HIGHLY_RELEVANT: "preferred",
  SUPPORTING: "supporting",
  OPTIONAL: "optional",
};

export function AtsIssues({ ats }: { ats: ATSAnalysisResult }) {
  const missing = ats.terms.filter((t) => !t.presentInResume);
  const { stats } = ats;

  return (
    <div>
      <p className="text-lg font-medium">{ats.readinessHeadline}</p>
      <p className="mt-1 text-ink-2">{ats.readinessSummary}</p>
      <dl className="mt-6 grid grid-cols-2 gap-px border border-rule bg-rule sm:grid-cols-3">
        {[
          ["Required terms found", `${stats.requiredTermsMatched} of ${stats.requiredTermsTotal}`],
          ["Preferred terms found", `${stats.preferredTermsMatched} of ${stats.preferredTermsTotal}`],
          ["Structure issues", String(stats.structuralRisksCount)],
        ].map(([label, value]) => (
          <div key={label} className="bg-paper px-4 py-3">
            <dt className="text-sm text-ink-2">{label}</dt>
            <dd className="mt-1 font-mono text-xl">{value}</dd>
          </div>
        ))}
      </dl>

      {missing.length > 0 && (
        <div className="mt-10">
          <h3 className="text-lg font-medium">Terms a screener won&apos;t find</h3>
          <ul className="mt-4 divide-y divide-rule border-y border-rule">
            {missing.map((t) => (
              <li key={t.requirementId} className="grid gap-2 py-5 md:grid-cols-[1fr_1fr] md:gap-8">
                <p>
                  <span className="font-medium">{t.term}</span>{" "}
                  <span className="font-mono text-xs text-ink-2">{termWeight[t.importance]}</span>
                </p>
                <p className="text-sm text-ink-2">{t.recommendation}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {ats.structuralRisks.length > 0 && (
        <div className="mt-10">
          <h3 className="text-lg font-medium">Structure</h3>
          <ul className="mt-4 divide-y divide-rule border-y border-rule">
            {ats.structuralRisks.map((r) => (
              <li key={r.id} className="grid gap-2 py-5 md:grid-cols-[1fr_1fr] md:gap-8">
                <div>
                  <p className="font-medium">
                    {r.title} <span className="font-mono text-xs font-normal text-ink-2">{r.severity.toLowerCase()} risk</span>
                  </p>
                  <p className="mt-1 text-sm text-ink-2">{r.issueDescription}</p>
                </div>
                <p className="text-sm">
                  <span className="font-mono text-xs text-ink-2">fix </span>
                  {r.suggestedFix}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-8 max-w-2xl text-sm text-ink-2">{ats.antiStuffingPolicy.guidingRule} Don&apos;t add a term you can&apos;t back with real work.</p>
    </div>
  );
}
