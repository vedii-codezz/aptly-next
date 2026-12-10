import { EducationEntry } from '@/types/profile';
import { OpportunityRequirement, RequirementStatus } from '@/types/opportunity';

const clean = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const ambiguous = (value: string) => !value.trim() || /\b(unknown|unspecified|related|suitable|equivalent|other|maybe|or)\b/i.test(value);
function degreeLevel(value: string): string | undefined {
  const text = clean(value);
  if (ambiguous(value)) return undefined;
  if (/\bbachelor|\bundergraduate\b/.test(text) || /^(ba|b a|bs|b s|bsc|b sc|be|b e|btech|b tech)\b/.test(text)) return 'bachelor';
  if (/\bmaster|\bpostgraduate\b/.test(text) || /^(ma|m a|ms|m s|msc|m sc|me|m e|mtech|m tech)\b/.test(text)) return 'master';
  if (/\b(doctor|doctorate|phd|ph d)\b/.test(text)) return 'doctorate';
  if (/\b(diploma|associate)\b/.test(text)) return text.includes('associate') ? 'associate' : 'diploma';
  return undefined;
}
function field(value: string): string | undefined {
  if (ambiguous(value)) return undefined;
  return clean(value).replace(/\bcse\b/g, 'computer science engineering').replace(/\bcs\b/g, 'computer science')
    .replace(/\bee\b/g, 'electrical engineering').replace(/\bai\b/g, 'artificial intelligence').replace(/\bml\b/g, 'machine learning');
}

/** Evaluates only explicit normalized constraints; uncertainty never becomes a positive decision. */
export function evaluateEducation(req: OpportunityRequirement, education?: EducationEntry) {
  const degrees = req.normalizedValue?.degreeLevels || [];
  const fields = req.normalizedValue?.fieldsOfStudy || [];
  const rule = `Degree level: ${degrees.join(' / ') || 'not constrained'}; field: ${fields.join(' / ') || 'not constrained'}`;
  const compare = (actual: string | undefined, expected: string[], normalize: (value: string) => string | undefined, includes = false): RequirementStatus => {
    if (!expected.length) return 'MATCHED';
    const value = actual ? normalize(actual) : undefined;
    if (!value) return 'UNKNOWN';
    const allowed = expected.map(normalize);
    if (allowed.some(option => option && (includes ? ` ${value} `.includes(` ${option} `) : value === option))) return 'MATCHED';
    return allowed.some(option => !option) ? 'UNKNOWN' : 'FAILED';
  };
  const levelStatus = compare(education?.degree, degrees, degreeLevel);
  const fieldStatus = compare(education?.field, fields, field, true);
  const enrollmentRequired = /currently enrolled|must be enrolled/i.test(req.sourceText);
  const status: RequirementStatus = !education || (!degrees.length && !fields.length) ? 'UNKNOWN'
    : levelStatus === 'FAILED' || fieldStatus === 'FAILED' || (enrollmentRequired && education.isCurrent === false) ? 'FAILED'
    : levelStatus === 'UNKNOWN' || fieldStatus === 'UNKNOWN' ? 'UNKNOWN' : 'MATCHED';
  const evidence = education ? `Degree: ${education.degree || 'unrecorded'}; field: ${education.field || 'unrecorded'}; institution: ${education.institution || 'unrecorded'}; enrollment: ${education.isCurrent ? 'current' : 'not current'}` : 'No education record provided';
  const reasoning = status === 'MATCHED' ? 'Recorded education satisfies the explicit degree and field constraints.'
    : status === 'FAILED' ? 'An explicit education value contradicts a defined degree, field or enrollment constraint.'
    : 'Education information or normalized constraints are missing or ambiguous; verify before confirming eligibility.';
  return { status, rule, evidence, reasoning };
}
