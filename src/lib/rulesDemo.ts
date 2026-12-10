import { defaultStudentProfile } from "@/data/demo/defaultProfile";
import { sampleOpportunities } from "@/data/demo/opportunities";
import { evaluateEligibility } from "@/lib/eligibility/engine";
import type { Availability } from "@/lib/details";

const sample = sampleOpportunities[0];
/** Four hard rules from the sample posting: graduation, degree, CGPA and on-site. */
const demoOpportunity = { ...sample, requirements: sample.requirements.filter((r) => ["req-1", "req-2", "req-6", "req-7"].includes(r.id)) };

/** Runs the real eligibility engine on the demo student, with the GPA and on-site answer the visitor picks. */
export function runRulesDemo(gpa: number, onSite: Availability) {
  const [edu, ...rest] = defaultStudentProfile.education;
  const profile = {
    ...defaultStudentProfile,
    education: [{ ...edu, gpa, gpaScale: 10 }, ...rest],
    location: { ...defaultStudentProfile.location, isOnSiteAvailable: onSite === "yes" ? true : onSite === "no" ? false : undefined },
  };
  return evaluateEligibility(profile, demoOpportunity);
}
