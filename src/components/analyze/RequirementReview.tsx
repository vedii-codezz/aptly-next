"use client";

import type { ExtractedRequirementItem } from "@/lib/gemini/schemas/opportunity";
import type { RequirementImportance } from "@/types/opportunity";
import { importanceName, Receipt } from "@/components/report/marks";
import { fieldClass } from "@/components/ui/styles";
import { isVerbatim } from "@/lib/opportunity/fromExtraction";

const importances = Object.keys(importanceName) as RequirementImportance[];

export function RequirementReview({
  listing,
  requirements,
  onChange,
}: {
  listing: string;
  requirements: ExtractedRequirementItem[];
  onChange: (next: ExtractedRequirementItem[]) => void;
}) {
  return (
    <ul className="border-t border-rule">
      {requirements.map((r, i) => (
        <li key={r.id} className="grid gap-3 border-b border-rule py-5 md:grid-cols-[1fr_auto] md:gap-6">
          <div className="min-w-0">
            <p className="font-medium">{r.title}</p>
            <div className="mt-2">
              <Receipt label={isVerbatim(listing, r.sourceText) ? "from the posting" : "Gemini’s paraphrase, not an exact quote. Check it against the posting"}>{r.sourceText}</Receipt>
            </div>
            {r.ambiguity !== "NONE" && r.interpretation && (
              <p className="mt-2 text-sm text-ink-2">
                <span className="font-mono text-xs">read as </span>
                {r.interpretation}
              </p>
            )}
          </div>
          <div className="flex items-start gap-2 md:flex-col md:items-stretch">
            <label className="sr-only" htmlFor={`imp-${r.id}`}>
              How much {r.title} matters
            </label>
            <select
              id={`imp-${r.id}`}
              value={r.importance}
              onChange={(e) => onChange(requirements.map((x, j) => (j === i ? { ...x, importance: e.target.value as RequirementImportance } : x)))}
              className={`${fieldClass} w-auto py-1.5 text-sm`}
            >
              {importances.map((imp) => (
                <option key={imp} value={imp}>
                  {importanceName[imp]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onChange(requirements.filter((_, j) => j !== i))}
              aria-label={`Remove ${r.title}`}
              className="px-2 py-1.5 text-sm text-ink-2 underline-offset-4 hover:text-ink hover:underline"
            >
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
