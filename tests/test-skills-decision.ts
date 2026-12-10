import assert from "node:assert/strict";
import { evaluateEligibility } from "@/lib/eligibility/engine";
import { requirementAction } from "@/lib/eligibility/recommendations";
import { summarizeMandatoryEligibility } from "@/lib/eligibility/summary";
import { buildStrategyPlan } from "@/lib/improvement/engine";
import { defaultStudentProfile } from "@/data/demo/defaultProfile";
import { sampleOpportunities } from "@/data/demo/opportunities";
import type { Opportunity, OpportunityRequirement } from "@/types/opportunity";

let n = 0;
const check = (cond: boolean, name: string) => { assert.ok(cond, name); n++; console.log(`PASS: ${name}`); };

// Sample posting with a mandatory skill the demo candidate never mentions anywhere.
const base = sampleOpportunities[0];
const kubernetes: OpportunityRequirement = {
  id: "req-k8s", category: "SKILL", importance: "MANDATORY", title: "Kubernetes", sourceText: "Kubernetes experience required.",
  normalizedValue: { requiredSkills: ["Kubernetes"] }, status: "UNKNOWN", evidence: [], trust: "UNKNOWN", isDeterministic: true,
};
const opp: Opportunity = { ...base, requirements: [...base.requirements, kubernetes] };
const profile = structuredClone(defaultStudentProfile);
profile.education[0].gpa = 8.6;
profile.education[0].gpaScale = 10;
const a = evaluateEligibility(profile, opp);
const k8s = a.evaluatedRequirements.find((r) => r.id === "req-k8s")!;

check(k8s.status === "UNKNOWN", "unmentioned mandatory skill is UNKNOWN, not FAILED");
check(a.verdict.verdict === "CAN_APPLY", "unmentioned mandatory skill does not lower the eligibility verdict");
check(a.gaps.competitivenessGaps.some((g) => g.requirementId === "req-k8s"), "unmentioned skill is listed as a fit gap");
check(!a.gaps.eligibilityGaps.some((g) => g.requirementId === "req-k8s") && !a.gaps.applicationGaps.some((g) => g.requirementId === "req-k8s"), "unmentioned skill is not an eligibility or verify-before-applying gap");
check(/add it if you have it/i.test(requirementAction(k8s)), "advice says to add it if you have it");
check(a.verdict.stats.matched < a.verdict.stats.total, "unmentioned skill lowers the fit tally");
check(buildStrategyPlan(a, opp, profile).applyDecision.decision !== "RESOLVE_ELIGIBILITY_FIRST", "strategy never asks to resolve eligibility for a skill");

// Even a FAILED status outside the eligibility categories cannot make a candidate ineligible.
const forced = a.evaluatedRequirements.map((r) => (r.category === "SKILL" || r.category === "EXPERIENCE" ? { ...r, status: "FAILED" as const } : r));
check(summarizeMandatoryEligibility(forced).failed === 0, "FAILED skill or experience does not count as an eligibility failure");

// Degree, GPA, graduation and location/availability still can.
const noOnSite = structuredClone(profile);
noOnSite.location = { ...noOnSite.location, isOnSiteAvailable: false };
check(evaluateEligibility(noOnSite, opp).verdict.verdict === "NOT_CURRENTLY_ELIGIBLE", "explicit on-site 'No' still makes the candidate ineligible");
const lowGpa = structuredClone(profile);
lowGpa.education[0].gpa = 7.1;
check(evaluateEligibility(lowGpa, opp).verdict.verdict === "NOT_CURRENTLY_ELIGIBLE", "same-scale GPA below cutoff still makes the candidate ineligible");

console.log(`SKILLS DECISION: ${n}/${n} tests passed`);

// README case file 001, reproduced exactly.
import { parseResumeText } from "@/lib/resume/parser";
import { createProfileFromResume } from "@/lib/resume/profileAdapter";
import { applyDetails, detailsFromProfile } from "@/lib/details";

const caseResume = parseResumeText(`Riya Sen

EDUCATION
Bachelor of Technology in Computer Science
Expected Graduation: 2028

SKILLS
JavaScript, React

PROJECTS
Study Planner | JavaScript, React
• Built a study planner in React and JavaScript that schedules revision sessions for 300+ classmates.`);
const caseProfile0 = createProfileFromResume(caseResume);
const caseProfile = applyDetails(caseProfile0, { ...detailsFromProfile(caseProfile0), gpa: "9.16", gpaScale: "10" });
const req = (id: string, category: OpportunityRequirement["category"], importance: OpportunityRequirement["importance"], title: string, normalizedValue: OpportunityRequirement["normalizedValue"]): OpportunityRequirement =>
  ({ id, category, importance, title, sourceText: title, normalizedValue, status: "UNKNOWN", evidence: [], trust: "UNKNOWN", isDeterministic: true });
const caseOpp: Opportunity = {
  ...base, id: "case-001", title: "Software Engineering Intern",
  requirements: [
    req("cgpa", "GPA", "MANDATORY", "CGPA ≥ 8.0", { minGpa: 8, gpaScale: 10 }),
    req("degree", "EDUCATION", "MANDATORY", "Bachelor's in Computer Science", { degreeLevels: ["bachelor"], fieldsOfStudy: ["computer science"] }),
    req("js", "SKILL", "MANDATORY", "JavaScript", { requiredSkills: ["JavaScript"] }),
    req("react", "SKILL", "PREFERRED", "React", { requiredSkills: ["React"] }),
    req("docker", "SKILL", "MANDATORY", "Docker", { requiredSkills: ["Docker"] }),
  ],
};
const caseResult = evaluateEligibility(caseProfile, caseOpp);
const st = (id: string) => caseResult.evaluatedRequirements.find((r) => r.id === id)!.status;
check(st("cgpa") === "MATCHED" && st("degree") === "MATCHED" && st("js") === "MATCHED" && st("react") === "MATCHED", "case file: CGPA, degree, JavaScript, React MATCHED");
check(st("docker") === "UNKNOWN", "case file: required Docker never mentioned is UNKNOWN");
check(caseResult.verdict.verdict === "CAN_APPLY", "case file: verdict is YOU CAN APPLY");
check(caseResult.gaps.competitivenessGaps.some((g) => g.requirementId === "docker"), "case file: Docker is a fit gap");
// "Experience with X" requirements that name skills are checked against the resume like skills.
const awsExp = req("aws", "EXPERIENCE", "MANDATORY", "AWS cloud services experience", { requiredSkills: ["React"] });
const expResult = evaluateEligibility(caseProfile, { ...caseOpp, requirements: [awsExp] });
check(expResult.evaluatedRequirements[0].status === "MATCHED", "experience naming a skill shown in a project is MATCHED, not left UNKNOWN");
const plainExp = req("hack", "EXPERIENCE", "BONUS", "Hackathon involvement", {});
check(evaluateEligibility(caseProfile, { ...caseOpp, requirements: [plainExp] }).evaluatedRequirements[0].status === "UNKNOWN", "experience without named skills keeps the default UNKNOWN");
// Verdict and next-move headlines are plain sentences, not Title Case.
const sentence = (h: string) => /^[A-Z][^A-Z]*(?:\. [A-Z][^A-Z]*)*[.]$/.test(h.replace(/\b(GPA|CGPA|AI)\b/g, "x"));
check(caseResult.verdict.headline === "You can apply. You meet every eligibility rule.", "can-apply headline is plain");
check(evaluateEligibility(noOnSite, opp).verdict.headline === "You can't apply yet. One hard requirement isn't met.", "blocked headline counts the hard requirement");
check(evaluateEligibility(defaultStudentProfile, base).verdict.headline === "You may be able to apply. A few required details are unknown.", "unknown-details headline is plain");
const headlines = [a.verdict, evaluateEligibility(noOnSite, opp).verdict, evaluateEligibility(lowGpa, opp).verdict].map((v) => v.headline);
const unknownProfile = structuredClone(defaultStudentProfile);
const unknownOpp = evaluateEligibility(unknownProfile, base);
headlines.push(unknownOpp.verdict.headline, buildStrategyPlan(unknownOpp, base, unknownProfile).applyDecision.headline,
  buildStrategyPlan(a, opp, profile).applyDecision.headline, buildStrategyPlan(evaluateEligibility(noOnSite, opp), opp, noOnSite).applyDecision.headline);
check(headlines.every(sentence), `every headline is sentence case: ${headlines.join(" | ")}`);
console.log(`SKILLS DECISION (with case file): ${n}/${n} tests passed`);
