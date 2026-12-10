import assert from "node:assert/strict";
import { mentionsSkill } from "@/lib/resume/skillMatch";
import { parseResumeText } from "@/lib/resume/parser";
import { matchResumeRequirement } from "@/lib/resume/requirementMatcher";
import type { OpportunityRequirement } from "@/types/opportunity";

let n = 0;
const check = (cond: boolean, name: string) => { assert.ok(cond, name); n++; console.log(`PASS: ${name}`); };
const skills = (text: string) => parseResumeText(`SKILLS\n${text}`).detectedSkills.map((s) => s.skill).sort();

check(JSON.stringify(skills("C++, Python")) === JSON.stringify(["C++", "Python"]), 'C++ is detected and does not also count as "C"');
check(JSON.stringify(skills("C#, Git")) === JSON.stringify(["C#", "Git"]), 'C# is detected and does not also count as "C"');
check(JSON.stringify(skills("C, Linux")) === JSON.stringify(["C", "Linux"]), "plain C is still detected");
check(JSON.stringify(skills(".NET, SQL")) === JSON.stringify([".NET", "SQL"]), ".NET is detected");
check(JSON.stringify(skills("Node.js, Express")) === JSON.stringify(["Express", "Node.js"]), "Node.js is detected");
check(JSON.stringify(skills("Languages: C++ (STL), C#.")) === JSON.stringify(["C#", "C++"]), "symbols followed by punctuation still match");

check(!mentionsSkill("I write C++ daily", "C") && mentionsSkill("I write C++ daily", "C++"), "C never matches inside C++");
check(!mentionsSkill("Worked in C# and .NET", "C") && mentionsSkill("Worked in C# and .NET", ".NET"), "C never matches inside C#");
check(!mentionsSkill("Built APIs in Node.js", "Node") && mentionsSkill("Built APIs in Node.js.", "Node.js"), "Node.js is one term, even before a full stop");
check(mentionsSkill("Python, SQL.", "SQL") && !mentionsSkill("PostgreSQL", "SQL"), "whole words only");

const req = (title: string, requiredSkills: string[]): OpportunityRequirement => ({
  id: "r", category: "SKILL", importance: "MANDATORY", title, sourceText: title, normalizedValue: { requiredSkills },
  status: "UNKNOWN", evidence: [], trust: "UNKNOWN", isDeterministic: true,
});
const resume = parseResumeText("SKILLS\nC++, Node.js");
check(matchResumeRequirement(req("C", ["C"]), resume).presence === "NOT_FOUND", 'a "C" requirement is not satisfied by a C++ line');
check(matchResumeRequirement(req("C++", ["C++"]), resume).presence === "PRESENT", "a C++ requirement finds the C++ line");

console.log(`SKILL MATCH: ${n}/${n} tests passed`);
