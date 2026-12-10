"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { JobInput } from "@/components/analyze/JobInput";
import { RequirementReview } from "@/components/analyze/RequirementReview";
import { MIN_RESUME_CHARS, ResumeInput } from "@/components/analyze/ResumeInput";
import { YourDetails } from "@/components/analyze/YourDetails";
import { primaryButton, secondaryButton } from "@/components/ui/styles";
import { applyDetails, detailsFromProfile, relevantFields, type Details } from "@/lib/details";
import type { OpportunityExtractionOutput } from "@/lib/gemini/schemas/opportunity";
import { opportunityFromExtraction } from "@/lib/opportunity/fromExtraction";
import { buildReport, REPORT_STORAGE_KEY } from "@/lib/report";
import { createProfileFromResume } from "@/lib/resume/profileAdapter";
import { parseResumeText } from "@/lib/resume/parser";
import type { Opportunity } from "@/types/opportunity";
import type { StudentProfile } from "@/types/profile";
import type { ResumeDocument } from "@/types/resume";

type Problem = { kind: "offline" } | { kind: "error"; message: string };

const steps = ["Resume and job", "Check what we read"];

export default function AnalyzePage() {
  const router = useRouter();
  const [step, setStep] = useState<0 | 1>(0);
  const [resumeText, setResumeText] = useState("");
  const [jobText, setJobText] = useState("");
  const [source, setSource] = useState<Opportunity["source"]>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [extraction, setExtraction] = useState<OpportunityExtractionOutput | null>(null);
  const [parsed, setParsed] = useState<{ resume: ResumeDocument; profile: StudentProfile } | null>(null);
  const [details, setDetails] = useState<Details | null>(null);
  const firstRender = useRef(true);
  const navigated = useRef(false);
  const reduce = useReducedMotion();
  // Reduced motion: steps swap at once, with no slide or fade.
  const stepMotion = (dx: number) =>
    reduce ? { initial: false as const } : { initial: { opacity: 0, x: dx }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: dx }, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] as const } };
  // Each step's heading mounts only after the previous step's exit animation, so it takes focus when it appears.
  const focusOnMount = useCallback((el: HTMLHeadingElement | null) => {
    if (el && navigated.current) el.focus({ preventScroll: true });
  }, []);

  // After a step change, move focus to the new step so screen readers and keyboards follow it.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    navigated.current = true;
    window.scrollTo({ top: 0 });
  }, [step]);

  const opportunity = useMemo(() => (extraction ? opportunityFromExtraction(extraction, source, jobText) : null), [extraction, source, jobText]);
  const fields = useMemo(() => (opportunity ? relevantFields(opportunity) : new Set<never>()), [opportunity]);
  const resumeReady = resumeText.trim().length >= MIN_RESUME_CHARS;
  const jobReady = jobText.trim().length > 0;

  async function readRequirements(e: React.FormEvent) {
    e.preventDefault();
    if (!resumeReady || !jobReady) return;
    setBusy(true);
    setProblem(null);
    try {
      const res = await fetch("/api/extract-job", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: jobText }) });
      const body = await res.json().catch(() => null);
      if (body?.offlineMode) return setProblem({ kind: "offline" });
      if (!res.ok || !body?.success) return setProblem({ kind: "error", message: body?.error || "Couldn't read the requirements. Try again in a moment." });
      const data = body.data as OpportunityExtractionOutput;
      if (!data.requirements.length) {
        return setProblem({ kind: "error", message: "No requirements were found in that text. Check that you pasted the full job description." });
      }
      const resume = parseResumeText(resumeText);
      const profile = createProfileFromResume(resume);
      setParsed({ resume, profile });
      setDetails(detailsFromProfile(profile));
      setExtraction(data);
      setStep(1);
    } catch {
      setProblem({ kind: "error", message: "Couldn't reach the server. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  }

  function score() {
    if (!opportunity || !parsed || !details) return;
    const report = buildReport(applyDetails(parsed.profile, details), opportunity, parsed.resume);
    try {
      sessionStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(report));
    } catch {
      setProblem({ kind: "error", message: "Your browser wouldn't store the report in this tab. Check that site storage isn't blocked, then try again." });
      return;
    }
    router.push("/report");
  }

  return (
    <div className="mx-auto max-w-5xl px-5 pt-10 pb-24 sm:px-8 sm:pt-14">
      <h1 className="font-serif text-5xl leading-[1.05] tracking-tight sm:text-6xl">Check a resume against a job</h1>
      <ol className="mt-6 flex flex-wrap gap-x-6 gap-y-1 font-mono text-sm">
        {steps.map((label, i) => (
          <li key={label} aria-current={step === i ? "step" : undefined} className={step === i ? "text-ink" : "text-ink-2"}>
            {i + 1} {label}
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait" initial={false}>
        {step === 0 ? (
          <motion.form
            key="inputs"
            onSubmit={readRequirements}
            {...stepMotion(-16)}
            className="mt-10 border-t border-ink pt-8"
            aria-labelledby="step-heading"
          >
            <h2 id="step-heading" ref={focusOnMount} tabIndex={-1} className="sr-only">
              Step 1: your resume and the job
            </h2>
            <div className="grid gap-10 lg:grid-cols-2">
              <ResumeInput value={resumeText} onChange={setResumeText} />
              <JobInput value={jobText} onChange={setJobText} onSource={setSource} />
            </div>

            {problem?.kind === "offline" && (
              <div role="alert" className="mt-8 border border-partial px-5 py-4">
                <p className="font-medium">Reading job postings isn&apos;t switched on here</p>
                <p className="mt-1 max-w-2xl text-sm text-ink-2">
                  Aptly uses Gemini to read the requirements out of a job posting, and this server has no Gemini API key set up. Your text is still here.
                  Whoever runs this server can add <code className="font-mono text-xs">GEMINI_API_KEY</code> to switch it on.
                </p>
                <Link href="/report/sample" className="mt-3 inline-block text-sm underline underline-offset-4">
                  See a sample report meanwhile
                </Link>
              </div>
            )}
            {problem?.kind === "error" && (
              <p role="alert" className="mt-8 border border-failed px-5 py-4 text-sm">
                {problem.message}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <button type="submit" disabled={busy || !resumeReady || !jobReady} aria-busy={busy} className={primaryButton}>
                {busy ? "Reading the posting…" : "Read the requirements"}
              </button>
              <p className="text-sm text-ink-2">Only the job posting goes to Gemini. Your resume is scored by fixed rules.</p>
            </div>
          </motion.form>
        ) : (
          <motion.div
            key="review"
            {...stepMotion(16)}
            className="mt-10 border-t border-ink pt-8"
          >
            <h2 ref={focusOnMount} tabIndex={-1} className="font-serif text-4xl leading-tight tracking-tight focus:outline-none">
              {extraction?.title || "What the posting asks for"}
            </h2>
            {extraction?.organization && <p className="mt-1 text-ink-2">{extraction.organization}</p>}

            <section aria-labelledby="reqs-heading" className="mt-10">
              <h3 id="reqs-heading" className="text-lg font-medium">
                Requirements we found · {extraction?.requirements.length ?? 0}
              </h3>
              <p className="mt-1 mb-4 max-w-2xl text-sm text-ink-2">
                Gemini pulled these out of the posting. Fix how much each one matters, or remove anything that isn&apos;t a real requirement.
              </p>
              {extraction && <RequirementReview listing={jobText} requirements={extraction.requirements} onChange={(requirements) => setExtraction({ ...extraction, requirements })} />}
            </section>

            <section aria-labelledby="details-heading" className="mt-14">
              <h3 id="details-heading" className="text-lg font-medium">
                Your details
              </h3>
              <div className="mt-4">{details && <YourDetails fields={fields} details={details} onChange={setDetails} />}</div>
            </section>

            {problem?.kind === "error" && (
              <p role="alert" className="mt-8 border border-failed px-5 py-4 text-sm">
                {problem.message}
              </p>
            )}

            <div className="mt-12 flex flex-wrap items-center gap-4">
              <button type="button" onClick={score} disabled={!extraction?.requirements.length} className={primaryButton}>
                Score my resume
              </button>
              <button
                type="button"
                onClick={() => {
                  setProblem(null);
                  setStep(0);
                }}
                className={secondaryButton}
              >
                Back to inputs
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
