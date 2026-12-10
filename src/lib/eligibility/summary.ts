import { OpportunityRequirement, RequirementCategory } from '@/types/opportunity';

/** The only categories that can decide eligibility. Skills and experience affect fit, never the verdict. */
export const ELIGIBILITY_CATEGORIES: ReadonlySet<RequirementCategory> = new Set(['EDUCATION', 'GPA', 'GRADUATION', 'LOCATION']);

/** Skill rules also cover experience requirements that name skills ("experience with AWS"). */
export const isSkillRequirement = (r: Pick<OpportunityRequirement, 'category' | 'normalizedValue'>) =>
  r.category === 'SKILL' || (r.category === 'EXPERIENCE' && Boolean(r.normalizedValue?.requiredSkills?.length));

export const decidesEligibility = (r: OpportunityRequirement) => r.importance === 'MANDATORY' && ELIGIBILITY_CATEGORIES.has(r.category);

/** Summarizes decisions already made by the deterministic eligibility engine. */
export function summarizeMandatoryEligibility(requirements: OpportunityRequirement[]) {
  const mandatory = requirements.filter(decidesEligibility);
  const count = (status: OpportunityRequirement['status']) => mandatory.filter(r => r.status === status).length;
  const matched = count('MATCHED'), failed = count('FAILED'), unknown = count('UNKNOWN'), partial = count('PARTIAL');
  const allMatched = mandatory.length > 0 && matched === mandatory.length;
  const message = failed > 0
    ? 'One or more mandatory requirements are not satisfied.'
    : partial > 0
    ? 'Mandatory requirements are not fully verified; eligibility requires verification.'
    : unknown > 0
    ? 'No confirmed mandatory failures; eligibility requires verification.'
    : allMatched
    ? 'All evaluated mandatory requirements are satisfied.'
    : 'No mandatory degree, GPA, graduation or location requirements were evaluated; eligibility cannot be confirmed.';
  return { total: mandatory.length, matched, failed, unknown, partial, allMatched, message };
}
