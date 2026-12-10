import type { OpportunityRequirement } from "@/types/opportunity";
import { skillPattern } from "@/lib/resume/skillMatch";

/** The words a requirement looks for: its normalized years, skills, places, fields and degree levels. */
export const requirementTerms = (r: OpportunityRequirement) => {
  const v = r.normalizedValue;
  const years = v?.minGradYear && v.maxGradYear ? Array.from({ length: v.maxGradYear - v.minGradYear + 1 }, (_, i) => String(v.minGradYear! + i)) : [];
  return [...years, ...(v?.exactGradYears ?? []).map(String), ...(v?.requiredSkills ?? []), ...(v?.locations ?? []), ...(v?.fieldsOfStudy ?? []), ...(v?.degreeLevels ?? [])].filter((t) => t.trim());
};

/** Splits `text` into plain and matched pieces, using the same whole-term rule the engine matches skills with. */
export function splitByTerms(text: string, terms: string[]): { text: string; hit: boolean }[] {
  const out: { text: string; hit: boolean }[] = [];
  const patterns = terms.map((t) => skillPattern(t, "gi"));
  let at = 0;
  while (at < text.length) {
    let best: RegExpExecArray | null = null;
    for (const p of patterns) {
      p.lastIndex = at;
      const m = p.exec(text);
      if (m && m[0] && (!best || m.index < best.index || (m.index === best.index && m[0].length > best[0].length))) best = m;
    }
    if (!best) break;
    if (best.index > at) out.push({ text: text.slice(at, best.index), hit: false });
    out.push({ text: best[0], hit: true });
    at = best.index + best[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at), hit: false });
  return out;
}
