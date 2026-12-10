import assert from "node:assert/strict";
import { parseResumeText } from "@/lib/resume/parser";
import { createProfileFromResume, parseGpa } from "@/lib/resume/profileAdapter";
import { evaluateEligibility } from "@/lib/eligibility/engine";
import { applyDetails, detailsFromProfile, relevantFields } from "@/lib/details";
import { sampleOpportunities } from "@/data/demo/opportunities";
import type { Opportunity } from "@/types/opportunity";

let n = 0;
const check = (cond: boolean, name: string) => { assert.ok(cond, name); n++; console.log(`PASS: ${name}`); };

// GPA text parsing keeps the scale it was written on.
check(JSON.stringify(parseGpa("3.8 / 4.0")) === JSON.stringify({ value: 3.8, scale: 4 }), "GPA with slash keeps its scale");
check(JSON.stringify(parseGpa("8.7 out of 10")) === JSON.stringify({ value: 8.7, scale: 10 }), "GPA 'out of' keeps its scale");
check(parseGpa("CGPA 9.1")?.scale === undefined, "bare GPA keeps unknown scale");

// No graduation year in the resume must not invent one.
const noYear = createProfileFromResume(parseResumeText("Jane Doe\n\nEDUCATION\nBachelor of Science in Computer Science\nState University\n\nSKILLS\nPython, SQL"));
check(noYear.education[0]?.graduationYear === undefined, "missing graduation year is not defaulted");
const opp = sampleOpportunities[0];
const grad = evaluateEligibility(noYear, opp).evaluatedRequirements.find((r) => r.category === "GRADUATION")!;
check(grad.status === "UNKNOWN", "missing graduation year evaluates UNKNOWN");

// A GPA on another scale is UNKNOWN, not FAILED.
const details = detailsFromProfile(noYear);
const fourPoint = applyDetails(noYear, { ...details, gpa: "3.8", gpaScale: "4" });
const gpaReq = evaluateEligibility(fourPoint, opp).evaluatedRequirements.find((r) => r.category === "GPA")!;
check(gpaReq.status === "UNKNOWN", "3.8/4.0 against an 8.0/10 rule stays UNKNOWN");
const tenPoint = applyDetails(noYear, { ...details, gpa: "7.2", gpaScale: "10" });
check(evaluateEligibility(tenPoint, opp).evaluatedRequirements.find((r) => r.category === "GPA")!.status === "FAILED", "same-scale GPA below cutoff FAILS");

// Three-state on-site answer maps exactly.
const onsite = (v: "yes" | "no" | "unsure") => applyDetails(noYear, { ...details, onSite: v }).location?.isOnSiteAvailable;
check(onsite("yes") === true && onsite("no") === false && onsite("unsure") === undefined, "on-site yes/no/unsure maps to true/false/undefined");

// Blank answers stay blank.
const blank = applyDetails(noYear, { ...details, graduationYear: "", gpa: "" });
check(blank.education[0].graduationYear === undefined && blank.education[0].gpa === undefined && blank.education[0].gpaScale === undefined, "blank details stay unknown");

// Only ask what the posting tests.
const fields = relevantFields(opp);
check(fields.has("gpa") && fields.has("graduation") && fields.has("education") && fields.has("onSite"), "sample posting asks GPA, graduation, education, on-site");
const skillsOnly: Opportunity = { ...opp, requirements: opp.requirements.filter((r) => r.category === "SKILL") };
check(relevantFields(skillsOnly).size === 0, "skills-only posting asks no details");

{
  const r = parseResumeText("SKILLS\nPython, Docker\n\nPROJECTS\nOCR Engine | Python, PyTorch\n• Built an OCR pipeline in Python.");
  assert.deepEqual(r.detectedSkills.find((s) => s.skill === "Python")!.inProjects, ["OCR Engine"], "skill used in a project is linked to it");
  assert.deepEqual(r.detectedSkills.find((s) => s.skill === "Docker")!.inProjects, [], "skill only listed has no project");
  n++; console.log("PASS: parser links skills to the projects that use them");
}
console.log(`PROFILE INPUT: ${n}/${n} tests passed`);
