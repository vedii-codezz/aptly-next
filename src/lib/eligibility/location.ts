import { StudentProfile } from '@/types/profile';
import { OpportunityRequirement, RequirementStatus } from '@/types/opportunity';

export function evaluateLocation(req: OpportunityRequirement, location: StudentProfile['location']) {
  const constraint = req.normalizedValue;
  const remote = constraint?.isRemote === true;
  const onSite = constraint?.isRemote === false || /on[- ]site|in[- ]person/i.test(req.sourceText);
  const places = constraint?.locations || [];
  const available = remote ? location?.isRemoteOk : onSite ? location?.isOnSiteAvailable : undefined;
  const residence = [location?.city, location?.state, location?.country].filter((v): v is string => Boolean(v?.trim()));
  const matchesPlace = places.some(place => residence.some(value => value.trim().toLowerCase() === place.trim().toLowerCase()));
  const geographicStatus = !places.length ? 'MATCHED' : !residence.length ? 'UNKNOWN' : matchesPlace ? 'MATCHED' : 'PARTIAL';
  const status: RequirementStatus = !constraint || (remote && onSite) ? 'UNKNOWN'
    : (remote || onSite) && available === false ? 'FAILED'
    : (remote || onSite) && available === undefined ? 'UNKNOWN'
    // The form asks "Can you work on-site where this job is?", so a Yes already covers the place.
    : onSite && !remote && available === true ? 'MATCHED'
    : !remote && !onSite && !places.length ? 'UNKNOWN' : geographicStatus;
  const mode = remote ? 'Remote' : onSite ? 'On-site' : 'Residence';
  const rule = `${mode}${remote || onSite ? ' availability must be explicitly confirmed' : ''}${onSite && !remote ? ' (a confirmed Yes covers the job location)' : ''}; allowed locations: ${places.join(' / ') || 'no normalized location restriction'}`;
  const evidence = `Recorded residence: ${residence.join(', ') || 'unknown'}; ${mode.toLowerCase()} availability: ${available === true ? 'explicitly confirmed' : available === false ? 'explicitly unavailable' : 'not confirmed'}`;
  const reasoning = status === 'MATCHED' && onSite && !remote ? 'You confirmed you can work on-site where this job is.'
    : status === 'MATCHED' ? 'The recorded geographic conditions and applicable explicit modality confirmation satisfy the requirement.'
    : status === 'FAILED' ? `The candidate explicitly confirmed they cannot meet the required ${mode.toLowerCase()} modality.`
    : status === 'PARTIAL' ? 'Availability is confirmed, but the recorded residence does not establish the required geographic condition. Verify the actual arrangement; do not infer inability to relocate or commute.'
    : 'Required availability, residence or normalized work-modality conditions are unconfirmed. Residence alone does not establish on-site availability.';
  return { status, rule, evidence, reasoning };
}
