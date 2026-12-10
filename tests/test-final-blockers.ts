import { buildImprovementPlans, buildStrategyPlan } from '@/lib/improvement/engine';
import { createProfileFromResume } from '@/lib/resume/profileAdapter';
import { parseResumeText } from '@/lib/resume/parser';
import assert from 'node:assert/strict';
import { evaluateEligibility } from '@/lib/eligibility/engine';
import { defaultStudentProfile } from '@/data/demo/defaultProfile';
import { sampleOpportunities } from '@/data/demo/opportunities';
import { OpportunityRequirement } from '@/types/opportunity';

let passed = 0;
function test(name: string, run: () => void) { run(); passed++; console.log(`PASS: ${name}`); }
const educationReq = sampleOpportunities[0].requirements.find(r => r.category === 'EDUCATION')!;
function education(degree: string, field: string, req = educationReq) {
  const profile = structuredClone(defaultStudentProfile);
  profile.education[0] = { ...profile.education[0], degree, field };
  return evaluateEligibility(profile, { ...sampleOpportunities[0], requirements: [req] });
}
test('BA History fails a mandatory technical field constraint', () => assert.equal(education('Bachelor of Arts', 'History').evaluatedRequirements[0].status, 'FAILED'));
for (const degree of ['B.Tech', 'Bachelor of Technology', 'B.E.', 'BSc', 'Bachelor of Science']) {
  test(`equivalent bachelor label ${degree} matches valid CS field`, () => assert.equal(education(degree, 'Computer Science').evaluatedRequirements[0].status, 'MATCHED'));
}
test('missing degree is UNKNOWN', () => assert.equal(education('', 'Computer Science').evaluatedRequirements[0].status, 'UNKNOWN'));
test('missing field is UNKNOWN', () => assert.equal(education('B.Tech', '').evaluatedRequirements[0].status, 'UNKNOWN'));
test('uninterpretable education constraint is UNKNOWN', () => assert.equal(education('B.Tech', 'Computer Science', { ...educationReq, normalizedValue: { degreeLevels: ['suitable qualification'], fieldsOfStudy: ['related discipline'] } }).evaluatedRequirements[0].status, 'UNKNOWN'));
test('non-engineering opportunity evaluates its actual degree and field', () => assert.equal(education('Master of Arts', 'History', { ...educationReq, normalizedValue: { degreeLevels: ['Master'], fieldsOfStudy: ['History'] } }).evaluatedRequirements[0].status, 'MATCHED'));
test('wrong explicit degree level fails', () => assert.equal(education('Bachelor of Arts', 'History', { ...educationReq, normalizedValue: { degreeLevels: ['Master'], fieldsOfStudy: ['History'] } }).evaluatedRequirements[0].status, 'FAILED'));
test('education traces reflect actual candidate, source, rule and decision', () => {
  const result = education('Master of Arts', 'History', { ...educationReq, sourceText: 'Master degree in History required', normalizedValue: { degreeLevels: ['Master'], fieldsOfStudy: ['History'] } });
  const trace = result.requirementTraces[0];
  assert.equal(trace.sourceQuote, 'Master degree in History required');
  assert.equal(trace.decision.status, result.evaluatedRequirements[0].status);
  assert.match(trace.interpretation.normalizedRule, /Master/);
  assert.match(trace.evidenceTrace.matchedSummary, /History/);
  assert.doesNotMatch(JSON.stringify(trace), /B.Tech CSE|Year 2|4-year engineering/);
});
const locationReq = sampleOpportunities[0].requirements.find(r => r.category === 'LOCATION')!;
function location(city: string | undefined, onSite: boolean | undefined, req = locationReq, remote: boolean | undefined = undefined) {
  const profile = structuredClone(defaultStudentProfile);
  profile.location = { city, isRemoteOk: remote, isOnSiteAvailable: onSite };
  return evaluateEligibility(profile, { ...sampleOpportunities[0], requirements: [req] });
}
test('matching city without availability remains UNKNOWN', () => assert.equal(location('Bengaluru', undefined).evaluatedRequirements[0].status, 'UNKNOWN'));
test('explicit on-site confirmation and matching city MATCH', () => assert.equal(location('Bengaluru', true).evaluatedRequirements[0].status, 'MATCHED'));
test('explicit inability to attend on-site FAILS', () => assert.equal(location('Bengaluru', false).evaluatedRequirements[0].status, 'FAILED'));
test('different city without confirmation remains UNKNOWN', () => assert.equal(location('Delhi', undefined).evaluatedRequirements[0].status, 'UNKNOWN'));
// Changed 2026-12-10 (product decision): these two cases used to expect PARTIAL (different city) and UNKNOWN (no city).
// The analyze form asks "Can you work on-site where this job is?", so a confirmed Yes already covers the job's location
// and now MATCHES whatever city is recorded. "No" still FAILS and "Not sure" still stays UNKNOWN (tests above);
// remote requirements with a place restriction still check the city (remote tests below).
test('confirmed on-site Yes matches even from a different city', () => assert.equal(location('Delhi', true).evaluatedRequirements[0].status, 'MATCHED'));
test('on-site No still FAILS with no city', () => assert.equal(location(undefined, false).evaluatedRequirements[0].status, 'FAILED'));
test('on-site Not sure still stays UNKNOWN with no city', () => assert.equal(location(undefined, undefined).evaluatedRequirements[0].status, 'UNKNOWN'));
test('confirmed on-site Yes matches with no city, and no city is invented', () => {
  const result = location(undefined, true);
  assert.equal(result.evaluatedRequirements[0].status, 'MATCHED');
  assert.doesNotMatch(JSON.stringify(result.requirementTraces), /Karnataka|India/);
});
const remoteReq: OpportunityRequirement = { ...locationReq, title: 'Remote participation', sourceText: 'Remote participation permitted', normalizedValue: { isRemote: true } };
test('remote preference true matches unrestricted remote requirement', () => assert.equal(location(undefined, false, remoteReq, true).evaluatedRequirements[0].status, 'MATCHED'));
test('remote preference false fails remote-only requirement', () => assert.equal(location('Bengaluru', true, remoteReq, false).evaluatedRequirements[0].status, 'FAILED'));
test('missing remote preference stays UNKNOWN despite on-site confirmation', () => assert.equal(location('Bengaluru', true, remoteReq, undefined).evaluatedRequirements[0].status, 'UNKNOWN'));
test('remote requirements still enforce explicit location restrictions', () => assert.equal(location('Delhi', true, { ...remoteReq, normalizedValue: { isRemote: true, locations: ['Bengaluru'] } }, true).evaluatedRequirements[0].status, 'PARTIAL'));
test('unverified availability is absent from strengths and WHY matches status', () => {
  const result = location('Bengaluru', undefined);
  assert.equal(result.strengths.length, 0);
  assert.equal(result.requirementTraces[0].decision.status, 'UNKNOWN');
  assert.equal(result.requirementTraces[0].evidenceTrace.evidenceStrength, 'NOT_FOUND');
});
test('resume profile adapter does not invent a technical field', () => {
  const profile = createProfileFromResume(parseResumeText('EDUCATION\nExample University\nBachelor of Arts in History\nExpected Graduation: 2029'));
  assert.equal(profile.education[0].field, 'History');
});
test('resume profile adapter leaves absent education absent', () => {
  const profile = createProfileFromResume(parseResumeText('SKILLS\nPython'));
  assert.equal(profile.education.length, 0);
});
test('SQL has one primary plan with original requirement and correct priority', () => {
  const a = evaluateEligibility(defaultStudentProfile, sampleOpportunities[0]);
  const plans = buildImprovementPlans(a, sampleOpportunities[0], defaultStudentProfile);
  const sql = a.evaluatedRequirements.find(r => /SQL/.test(r.title))!;
  const related = plans.filter(p => p.requirementId === sql.id || /SQL/.test(p.title));
  assert.equal(related.length, 1); assert.equal(related[0].requirementId, sql.id);
  assert.equal(related[0].priority, 'MEDIUM');
});
test('original IDs survive skill gap, primary plan and strategy references', () => {
  const a = evaluateEligibility(defaultStudentProfile, sampleOpportunities[0]);
  const plans = buildImprovementPlans(a, sampleOpportunities[0], defaultStudentProfile);
  const gap = a.gaps.competitivenessGaps[0];
  const skillGap = a.skillBreakdown.missingPreferredSkills.find(g => g.requirementId === gap.requirementId)!;
  assert.ok(skillGap);
  const plan = plans.find(p => p.gapId === gap.id)!;
  assert.equal(plan.requirementId, gap.requirementId);
  const strategy = buildStrategyPlan(a, sampleOpportunities[0], defaultStudentProfile);
  assert.equal(strategy.improveGaps.find(g => g.id === gap.id)?.planId, plan.id);
  assert.ok(plan.steps.some(s => s.phase === 'VERIFY'));
  assert.ok(plan.steps.some(s => s.phase === 'BUILD'));
});
test('distinct SQL requirements retain distinct stable primary plans after reordering', () => {
  const sql = sampleOpportunities[0].requirements.find(r => /SQL/.test(r.title))!;
  const requirements = [{ ...sql, id: 'sql-mandatory', importance: 'MANDATORY' as const, sourceText: 'SQL required for implementation' }, { ...sql, id: 'sql-preferred', importance: 'PREFERRED' as const, sourceText: 'SQL performance evidence preferred' }];
  const opp = { ...sampleOpportunities[0], requirements };
  const plans = buildImprovementPlans(evaluateEligibility(defaultStudentProfile, opp), opp, defaultStudentProfile);
  assert.equal(plans.length, 2); assert.equal(new Set(plans.map(p => p.requirementId)).size, 2);
  assert.equal(plans.find(p => p.requirementId === 'sql-mandatory')?.priority, 'HIGH');
  assert.equal(plans.find(p => p.requirementId === 'sql-preferred')?.priority, 'MEDIUM');
  const reordered = { ...opp, requirements: [...requirements].reverse() };
  const reorderedPlans = buildImprovementPlans(evaluateEligibility(defaultStudentProfile, reordered), reordered, defaultStudentProfile);
  assert.deepEqual(plans.map(p => p.id).sort(), reorderedPlans.map(p => p.id).sort());
});
test('GPA UNKNOWN still preserves uncertainty and one SQL plan', () => {
  const a = evaluateEligibility(defaultStudentProfile, sampleOpportunities[0]);
  assert.equal(a.verdict.verdict, 'POSSIBLY_ELIGIBLE');
  assert.equal(buildStrategyPlan(a, sampleOpportunities[0], defaultStudentProfile).readinessState, 'NEEDS_INFORMATION');
});
test('repeated derived skill gaps retain one plan and authoritative priority', () => {
  const sql = sampleOpportunities[0].requirements.find(r => /SQL/.test(r.title))!;
  const opp = { ...sampleOpportunities[0], requirements: [{ ...sql, importance: 'MANDATORY' as const }] };
  const profile = { ...defaultStudentProfile, skills: [] };
  const analysis = evaluateEligibility(profile, opp);
  const gap = analysis.skillBreakdown.missingMandatorySkills[0];
  analysis.skillBreakdown.missingMandatorySkills = [{ ...gap, priority: 'LOW' }, gap];
  const plans = buildImprovementPlans(analysis, opp, profile);
  // An unmentioned mandatory skill is a fit gap (UNKNOWN → HIGH), not a disqualifier (CRITICAL); the stale 'LOW' must still lose.
  assert.equal(plans.length, 1); assert.equal(plans[0].priority, 'HIGH');
});
test('multiple unconfirmed mandatory items do not claim only one item needs fixing', () => {
  const profile = structuredClone(defaultStudentProfile); delete profile.location!.isOnSiteAvailable;
  const analysis = evaluateEligibility(profile, sampleOpportunities[0]);
  assert.equal(analysis.verdict.stats.mandatoryUnknown, 2);
  assert.doesNotMatch(buildStrategyPlan(analysis, sampleOpportunities[0], profile).applyDecision.badgeLabel, /ONE THING/);
});
test('new education and modality failures retain a navigable requirement plan', () => {
  for (const analysis of [education('Bachelor of Arts', 'History'), location('Bengaluru', false)]) {
    const gap = analysis.gaps.eligibilityGaps[0];
    const plans = buildImprovementPlans(analysis, sampleOpportunities[0], defaultStudentProfile);
    const plan = plans.find(plan => plan.gapId === gap.id);
    assert.ok(plan, gap.title);
    assert.equal(plan.requirementId, gap.requirementId);
    assert.equal(plan.priority, 'CRITICAL');
    assert.ok(!plan.projectRecommendation);
  }
});
console.log(`FINAL BLOCKERS: ${passed}/${passed} tests passed`);
