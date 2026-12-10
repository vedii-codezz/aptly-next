import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { OpportunityExtractionSchema } from "@/lib/gemini/schemas/opportunity";
import { isVerbatim, opportunityFromExtraction, PARAPHRASE_LOCATION } from "@/lib/opportunity/fromExtraction";
import { evaluateEligibility } from "@/lib/eligibility/engine";
import { defaultStudentProfile } from "@/data/demo/defaultProfile";
import { POST } from "@/app/api/extract-job/route";

const extraction = OpportunityExtractionSchema.parse({
  title: "Data Intern",
  description: "Summer data internship.",
  requirements: [
    { id: "r1", title: "Bachelor's in CS", category: "EDUCATION", importance: "MANDATORY", sourceText: "Must be pursuing a bachelor's in computer science.",
      normalizedValue: { degreeLevels: ["bachelor"], fieldsOfStudy: ["computer science"] } },
    { id: "r2", title: "Python or Java", category: "SKILL", importance: "MANDATORY", sourceText: "Python or Java required.",
      normalizedValue: { requiredSkills: ["Python", "Java"] } },
    { id: "r3", title: "On-site in Pune", category: "LOCATION", importance: "MANDATORY", sourceText: "On-site in Pune.",
      normalizedValue: { locations: ["Pune"], isRemote: false } },
  ],
});

const opp = opportunityFromExtraction(extraction);
assert.equal(opp.requirements.length, 3);
assert.ok(opp.requirements.every((r) => r.status === "UNKNOWN" && r.evidence.length === 0), "engine input starts UNKNOWN");
assert.deepEqual(opp.requirements[1].normalizedValue?.requiredSkills, ["Python", "Java"], "skills reach the engine field");
assert.equal(opp.requirements[2].normalizedValue?.isRemote, false);

// Unconfirmed on-site availability must stay UNKNOWN, never FAILED.
const profile = structuredClone(defaultStudentProfile);
profile.location = { ...profile.location, isOnSiteAvailable: undefined };
const loc = evaluateEligibility(profile, opp).evaluatedRequirements.find((r) => r.id === "r3")!;
assert.equal(loc.status, "UNKNOWN");
// Quotes must be verbatim; stitched or paraphrased text is labelled, never shown as a quote.
const listing = "INTERN\nKolkata, India | Posted on 08/06/2026\nCity\nKolkata\nRequirements:\nBachelor’s or Master’s degree   in Computer Science.";
assert.ok(isVerbatim(listing, "Bachelor's or Master's degree in computer science."), "curly quotes, case and spacing are ignored");
assert.ok(!isVerbatim(listing, "Kolkata, India | City: Kolkata"), "stitched lines are not a quote");
const labelled = opportunityFromExtraction({ ...extraction, requirements: [{ ...extraction.requirements[0], sourceText: "Kolkata, India | City: Kolkata" }] }, undefined, listing);
assert.equal(labelled.requirements[0].sourceLocation, PARAPHRASE_LOCATION);
console.log("EXTRACTION: schema and conversion checks passed");

const post = (body: unknown) => POST(new NextRequest("http://localhost/api/extract-job", { method: "POST", body: JSON.stringify(body) }));
(async () => {
  assert.equal((await post({ text: "" })).status, 400, "empty listing rejected");
  assert.equal((await post({ text: "x".repeat(50_001) })).status, 413, "oversized listing rejected");
  const offline = await post({ text: "Python required." });
  assert.equal(offline.status, 503, "no key -> offline");
  assert.equal((await offline.json()).offlineMode, true);
  console.log("EXTRACTION: 10/10 route and conversion checks passed");
})();
