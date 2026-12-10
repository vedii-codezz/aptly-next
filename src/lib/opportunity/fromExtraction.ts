import type { OpportunityExtractionOutput } from "@/lib/gemini/schemas/opportunity";
import type { Opportunity } from "@/types/opportunity";

export const PARAPHRASE_LOCATION = "Paraphrased by Gemini";

const squash = (s: string) => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, " ").trim();

/** True when `quote` appears word for word in the listing (ignoring case, curly quotes and whitespace). */
export function isVerbatim(listing: string, quote: string) {
  return quote.trim().length > 0 && squash(listing).includes(squash(quote));
}

/** Turns a reviewed Gemini extraction into the engine's input. Every requirement starts UNKNOWN: the engine decides. */
export function opportunityFromExtraction(
  extraction: OpportunityExtractionOutput,
  source?: Opportunity["source"],
  listingText?: string
): Opportunity {
  return {
    id: `opp-${Date.now()}`,
    title: extraction.title || "Untitled opportunity",
    organization: extraction.organization || "Unknown organization",
    type: extraction.type,
    deadline: extraction.deadline,
    deadlineRelative: extraction.deadlineRelative,
    location: extraction.location,
    stipendOrAward: extraction.stipendOrAward,
    description: extraction.description,
    source,
    sourceUrl: source?.originalUrl,
    isSample: false,
    tags: [extraction.type],
    requirements: extraction.requirements.map((r) => ({
      id: r.id,
      category: r.category,
      importance: r.importance,
      title: r.title,
      sourceText: r.sourceText,
      normalizedValue: r.normalizedValue,
      status: "UNKNOWN",
      evidence: [],
      reasoning: r.interpretation || "Extracted from the listing and reviewed by the candidate.",
      trust: "USER_CONFIRMED",
      sourceLocation: listingText !== undefined && !isVerbatim(listingText, r.sourceText) ? PARAPHRASE_LOCATION : "Opportunity listing",
      isDeterministic: true,
    })),
  };
}
