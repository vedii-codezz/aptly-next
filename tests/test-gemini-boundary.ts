import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { NextRequest } from "next/server";

// A fake key makes the real client construct; only its network method is replaced.
process.env.GEMINI_API_KEY = "test-key-not-real";
import { getGeminiClient } from "@/lib/gemini/client";
import { POST } from "@/app/api/extract-job/route";
import { demoResumeRawText } from "@/data/demo/demoResume";
import { defaultStudentProfile } from "@/data/demo/defaultProfile";

let n = 0;
const pass = (name: string) => { n++; console.log(`PASS: ${name}`); };

const sent: unknown[] = [];
const models = getGeminiClient()!.models as unknown as { generateContent: (req: unknown) => Promise<{ text: string }> };
models.generateContent = async (req) => {
  sent.push(req);
  return { text: JSON.stringify({ title: "Intern", description: "Data internship.", requirements: [{ id: "r1", title: "Python", category: "SKILL", importance: "MANDATORY", sourceText: "Python required." }] }) };
};
const post = (body: unknown) => POST(new NextRequest("http://localhost/api/extract-job", { method: "POST", body: JSON.stringify(body) }));
const JOB = "Data Intern. Python required. Must be pursuing a bachelor's degree.";

(async () => {
  // 1. Every Gemini call goes through one route.
  const files: string[] = [];
  const walk = (d: string) => readdirSync(d).forEach((f) => { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.tsx?$/.test(f)) files.push(p); });
  walk("src");
  const sdkUsers = files.filter((f) => /@google\/genai/.test(readFileSync(f, "utf8")));
  const clientUsers = files.filter((f) => /@\/lib\/gemini\/client/.test(readFileSync(f, "utf8")));
  assert.deepEqual(sdkUsers, ["src/lib/gemini/client.ts"], "only the client module imports the Gemini SDK");
  assert.deepEqual(clientUsers, ["src/app/api/extract-job/route.ts"], "only the extract-job route uses the Gemini client");
  pass("the extract-job route is the only path to Gemini");

  // 2. The browser sends that route the job text and nothing else.
  const page = readFileSync("src/app/analyze/page.tsx", "utf8");
  const calls = page.match(/fetch\("\/api\/extract-job"[^)]*\)/g) ?? [];
  assert.equal(calls.length, 1, "one call to the extract route");
  assert.match(calls[0], /body: JSON\.stringify\(\{ text: jobText \}\)/, "the analyze page sends only the job text");
  pass("the analyze page sends only { text: jobText }");

  // 3. Resume fields are refused before Gemini is called.
  for (const extra of [{ resume: demoResumeRawText }, { resumeText: demoResumeRawText }, { profile: defaultStudentProfile }, { details: { gpa: "8.6" } }, { file: "base64..." }]) {
    const res = await post({ text: JOB, ...extra });
    assert.equal(res.status, 400, `refuses ${Object.keys(extra)[0]}`);
  }
  assert.equal(sent.length, 0, "Gemini is never called when resume fields are present");
  pass("resume, profile, details and file fields are refused with 400, and Gemini is not called");

  // 4. A clean request sends the job text only.
  const ok = await post({ text: JOB });
  assert.equal(ok.status, 200);
  assert.equal(sent.length, 1);
  const payload = JSON.stringify(sent[0]);
  assert.ok(payload.includes("Python required."), "the job text is sent");
  for (const line of demoResumeRawText.split("\n").map((l) => l.trim()).filter((l) => l.length > 12)) {
    assert.ok(!payload.includes(line), `resume line leaked: ${line}`);
  }
  assert.ok(!payload.includes(defaultStudentProfile.name), "no profile data is sent");
  assert.deepEqual(Object.keys(sent[0] as object).sort(), ["config", "contents", "model"]);
  pass("the Gemini request holds the model, the prompt and the job text, and no resume or profile data");

  console.log(`GEMINI BOUNDARY: ${n}/${n} tests passed`);
})().catch((e) => { console.error(e); process.exit(1); });
