import assert from "node:assert/strict";
import { requirementTerms, splitByTerms } from "@/lib/highlight";
import { runRulesDemo } from "@/lib/rulesDemo";
import { sampleOpportunities } from "@/data/demo/opportunities";

let n = 0;
const check = (cond: boolean, name: string) => { assert.ok(cond, name); n++; console.log(`PASS: ${name}`); };
const hits = (text: string, terms: string[]) => splitByTerms(text, terms).filter((p) => p.hit).map((p) => p.text);
const status = (r: ReturnType<typeof runRulesDemo>, id: string) => r.evaluatedRequirements.find((x) => x.id === id)!.status;

// Word highlight: same whole-term rule as the engine, and the pieces always rebuild the original text.
check(JSON.stringify(hits("Python, C++, C and Java", ["C", "C++", "Python"])) === JSON.stringify(["Python", "C++", "C"]), "C++ is one hit and C never matches inside it");
check(JSON.stringify(hits("Built in Node.js", ["Node"])) === "[]", "Node does not match inside Node.js");
check(JSON.stringify(hits("bengaluru, India", ["Bengaluru"])) === JSON.stringify(["bengaluru"]), "matching ignores case");
const text = "B.Tech in Computer Science, graduating 2029 in Bengaluru";
check(splitByTerms(text, ["Computer Science", "2029", "Bengaluru"]).map((p) => p.text).join("") === text, "pieces rebuild the original text");
check(splitByTerms("nothing here", []).length === 1, "no terms leaves one plain piece");
const grad = sampleOpportunities[0].requirements.find((r) => r.id === "req-1")!;
check(["2027", "2028", "2029"].every((y) => requirementTerms(grad).includes(y)), "a graduation window looks for every year in it");

// Try-the-rules demo: real engine calls, so the verdict follows the rules.
check(runRulesDemo(8.6, "yes").verdict.verdict === "CAN_APPLY", "GPA 8.6 and on-site Yes: you can apply");
const no = runRulesDemo(8.6, "no");
check(no.verdict.verdict === "NOT_CURRENTLY_ELIGIBLE" && status(no, "req-7") === "FAILED", "on-site No fails the location rule and flips the verdict");
const unsure = runRulesDemo(8.6, "unsure");
check(unsure.verdict.verdict === "POSSIBLY_ELIGIBLE" && status(unsure, "req-7") === "UNKNOWN", "on-site Not sure stays unknown, never a no");
const low = runRulesDemo(7.5, "yes");
check(low.verdict.verdict === "NOT_CURRENTLY_ELIGIBLE" && status(low, "req-6") === "FAILED", "GPA 7.5 fails the 8.0 minimum");
check(status(runRulesDemo(8.0, "yes"), "req-6") === "MATCHED", "GPA exactly 8.0 meets the minimum");
console.log(`\n${n} checks passed.`);
