import Link from "next/link";
import { ScrollFrame } from "@/components/landing/ScrollFrame";
import { ScrollMoments } from "@/components/landing/ScrollMoments";
import { Item, Stagger } from "@/components/ui/Reveal";
import { Receipt, StatusMark } from "@/components/report/marks";
import { RequirementRow } from "@/components/report/RequirementRow";
import { Verdict } from "@/components/report/Verdict";
import { primaryButton, secondaryButton } from "@/components/ui/styles";
import { getSampleReport } from "@/lib/sampleReport";
import type { RequirementStatus } from "@/types/opportunity";

const statusMeaning: Record<RequirementStatus, string> = {
  MATCHED: "Your resume shows it.",
  PARTIAL: "It's there, but thin.",
  FAILED: "Your resume or details contradict a rule.",
  UNKNOWN: "Not found. That's missing information, never a no.",
};

const steps = [
  { title: "Gemini reads the job posting", body: "Only the posting. It lists each requirement and quotes the line it came from. It never sees your resume and never scores anything." },
  { title: "You check what it read", body: "Change how important a requirement is, remove anything it got wrong, and add details your resume doesn't say, like your GPA or whether you can work on-site." },
  { title: "Fixed rules decide every status", body: "The same TypeScript rules run every time. Each row shows the rule it applied, so you can see exactly why it landed where it did." },
];

export default function Home() {
  const sample = getSampleReport();
  const { analysis, resumeFit, strategy } = sample;
  const req = (id: string) => analysis.evaluatedRequirements.find((r) => r.id === id)!;
  const quote = (id: string) => resumeFit.traces.find((t) => t.requirementId === id)?.resumeEvidenceLocations?.[0]?.snippet;
  const traceById = new Map(analysis.requirementTraces.map((t) => [t.requirementId, t]));
  const resumeById = new Map(resumeFit.traces.map((t) => [t.requirementId, t]));
  const ledger = [
    { r: req("req-3"), resume: quote("req-3"), note: "Listed here, and used in the OCR project, so the rules count it as shown." },
    { r: req("req-5"), resume: "No line in the resume mentions SQL.", note: "The student's details claim SQL, but nothing shows it in use, so it stays partial.", muted: true },
    { r: req("req-6"), resume: "No line in the resume gives a CGPA.", note: "The rules won't guess. Confirm it before you apply.", muted: true },
  ];
  const ordered = ["MANDATORY", "PREFERRED", "BONUS", "INFORMATIONAL"].flatMap((i) => analysis.evaluatedRequirements.filter((r) => r.importance === i));

  return (
    <ScrollMoments>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div data-parallax aria-hidden className="pointer-events-none absolute top-20 right-[max(2rem,calc(50%-30rem))] hidden size-72 rounded-full border-[6px] border-double border-gold opacity-70 sm:block" />
        <div className="relative mx-auto max-w-5xl px-5 pt-16 pb-20 sm:px-8 sm:pt-24 sm:pb-28">
          <p data-hero-after className="font-mono text-sm text-ink-2">For students, new grads and career switchers</p>
          {/* Each line rises from behind its own mask. */}
          <h1 className="mt-5 max-w-4xl font-serif text-6xl leading-[0.98] tracking-tight sm:text-8xl">
            <span className="block overflow-hidden pb-[0.1em]"><span data-line className="block">No mysterious </span></span>
            <span className="-mt-[0.1em] block overflow-hidden pb-[0.1em]"><span data-line className="block">percentages.</span></span>
          </h1>
          <p data-hero-after className="mt-7 max-w-2xl text-lg text-ink-2 sm:text-xl">
            Aptly puts every requirement in a job posting next to the line in your resume that answers it. Fixed rules decide each one, and you can check every decision.
          </p>
          <div data-hero-after className="mt-10 flex flex-wrap items-center gap-3">
            <Link href="/analyze" className={primaryButton}>Check my resume</Link>
            <Link href="#sample" className={secondaryButton}>Scroll a sample report</Link>
          </div>
        </div>
      </section>

      {/* The percentage, struck out */}
      <section aria-labelledby="percent" className="border-y border-rule bg-paper-2">
        <div className="mx-auto grid max-w-5xl gap-12 px-5 py-20 sm:px-8 md:grid-cols-[0.8fr_1.2fr] md:gap-16 md:py-28">
          <div>
            <Stagger>
              <Item><h2 id="percent" className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">What would 78% even mean?</h2></Item>
              <Item>
                <p className="mt-4 text-ink-2">
                  A match score can&apos;t tell you which requirement you&apos;re missing, whether the tool simply didn&apos;t find something, or what to fix first.
                </p>
              </Item>
            </Stagger>
            <p data-percentage className="relative mt-10 inline-block font-serif text-8xl leading-none text-ink-2 sm:text-9xl">
              <span aria-hidden>78%</span>
              <span className="sr-only">A 78% match score, struck out</span>
              <span data-strike aria-hidden className="absolute top-1/2 -right-2 -left-2 h-1.5 origin-left -rotate-6 bg-accent-fill" />
            </p>
            <p className="mt-3 font-mono text-xs text-ink-2">An illustrative match score, not from any real tool</p>
            <div data-parallax aria-hidden className="mt-12 hidden w-40 gap-2.5 sm:grid">
              {[100, 80, 92, 64, 86].map((w) => <span key={w} className="block h-px bg-sage" style={{ width: `${w}%` }} />)}
            </div>
          </div>

          <div>
            <p className="font-mono text-sm text-ink-2">The same resume and posting, three rows from the sample report</p>
            <ul className="mt-4 grid gap-4">
              {ledger.map(({ r, resume, note, muted }) => (
                <li key={r.id} data-ledger-row className="border border-rule bg-paper p-4 sm:p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-medium">{r.title}</h3>
                    <StatusMark status={r.status} />
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Receipt label="from the posting">{r.sourceText}</Receipt>
                    <Receipt label="from the resume" muted={muted}>{resume}</Receipt>
                  </div>
                  <p className="mt-3 text-sm text-ink-2">{note}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how" className="relative mx-auto max-w-5xl px-5 py-20 sm:px-8 md:py-28">
        <svg data-parallax aria-hidden viewBox="0 0 24 200" className="pointer-events-none absolute top-24 right-5 hidden h-56 w-6 text-sage sm:block">
          {Array.from({ length: 21 }, (_, i) => <line key={i} x1={i % 5 ? 12 : 4} x2="24" y1={i * 10} y2={i * 10} stroke="currentColor" strokeWidth="1.5" />)}
        </svg>
        <Stagger>
          <Item><h2 id="how" className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">How a report is decided</h2></Item>
          <Item><p className="mt-4 max-w-2xl text-ink-2">The AI reads. It doesn&apos;t judge.</p></Item>
        </Stagger>
        <ol className="relative mt-12 grid gap-12 pl-10 sm:pl-14">
          <span data-draw-line aria-hidden className="absolute top-2 bottom-2 left-[11px] w-0.5 origin-top bg-gold sm:left-[15px]" />
          {steps.map((s, i) => (
            <li key={s.title} className="relative">
              <span data-step-num aria-hidden className="absolute top-0.5 -left-10 grid size-6 place-items-center border border-ink bg-paper font-mono text-xs sm:-left-14 sm:size-8 sm:text-sm">
                {i + 1}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl">{s.title}</h3>
              <p className="mt-2 max-w-2xl text-ink-2">{s.body}</p>
            </li>
          ))}
        </ol>

        <h3 className="mt-20 font-mono text-sm text-ink-2">Four statuses, and nothing in between</h3>
        <Stagger as="dl" className="mt-4 grid border-t border-rule sm:grid-cols-2">
          {(Object.keys(statusMeaning) as RequirementStatus[]).map((s) => (
            <Item key={s} className="flex flex-col gap-1 border-b border-rule py-4 sm:flex-row sm:gap-3 sm:odd:pr-8">
              <dt className="shrink-0 sm:w-24"><StatusMark status={s} /></dt>
              <dd className="min-w-0 break-words text-ink-2">{statusMeaning[s]}</dd>
            </Item>
          ))}
        </Stagger>
      </section>

      {/* Eligibility vs fit */}
      <section aria-labelledby="two" className="border-y border-rule bg-paper-2">
        <div className="relative mx-auto max-w-5xl px-5 py-20 sm:px-8 md:py-28">
          <svg data-parallax aria-hidden viewBox="0 0 48 48" className="pointer-events-none absolute top-12 right-5 size-12 text-gold sm:right-8">
            <path d="M8 2h38v38" fill="none" stroke="currentColor" strokeWidth="3" />
          </svg>
          <Stagger>
            <Item><h2 id="two" className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">Two questions, kept apart</h2></Item>
          </Stagger>
          <Stagger className="mt-10 grid gap-10 md:grid-cols-2 md:gap-16">
            <Item className="border-t border-ink pt-5">
              <h3 className="font-serif text-2xl sm:text-3xl">Can I apply?</h3>
              <p className="mt-3 text-ink-2">
                Only the hard rules decide this: degree, GPA, graduation year, and where you can work. If your resume doesn&apos;t say, the answer is &ldquo;confirm it&rdquo;, not &ldquo;no&rdquo;.
              </p>
            </Item>
            <Item className="border-t border-ink pt-5">
              <h3 className="font-serif text-2xl sm:text-3xl">How strong is it?</h3>
              <p className="mt-3 text-ink-2">
                Skills and experience. A required skill your resume never mentions is a gap to close, with advice to add it if you have it. It never makes you ineligible.
              </p>
            </Item>
          </Stagger>
        </div>
      </section>

      {/* Live sample report */}
      <section id="sample" aria-labelledby="sample-title" className="mx-auto max-w-5xl scroll-mt-20 px-5 py-20 sm:px-8 md:py-28">
        <Stagger>
          <Item><h2 id="sample-title" className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">A real report, on demo data</h2></Item>
          <Item>
            <p className="mt-4 max-w-2xl text-ink-2">
              A fictional student against a fictional internship, decided by the same rules your report uses.<span className="hidden md:inline"> Scroll inside the page below.</span>
            </p>
          </Item>
        </Stagger>
        <div className="relative mt-10">
        <div data-parallax="behind" aria-hidden className="pointer-events-none absolute inset-0 translate-x-2.5 translate-y-2.5 bg-rule" />
        <div data-rise className="relative border border-ink bg-paper">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule px-5 py-3 font-mono text-xs text-ink-2 sm:px-8">
            <span>{sample.opportunity.title}</span>
            <span>{sample.opportunity.organization}</span>
          </div>
          <ScrollFrame label="Sample report">
            <Verdict analysis={analysis} strategy={strategy} />
            <h3 className="mt-14 font-mono text-sm text-ink-2">Requirement by requirement · {ordered.length}</h3>
            <ul className="mt-2 border-t border-rule">
              {ordered.map((r, i) => (
                <RequirementRow key={r.id} index={i} requirement={r} trace={traceById.get(r.id)} resumeTrace={resumeById.get(r.id)} />
              ))}
            </ul>
          </ScrollFrame>
        </div>
        </div>
        <p className="mt-8">
          <Link href="/report/sample" className="link">
            Open the full sample report, with gaps, applicant tracking and resume fixes
          </Link>
        </p>
      </section>

      {/* Close */}
      <section aria-labelledby="close" className="relative overflow-hidden border-t border-ink">
        <div data-parallax aria-hidden className="pointer-events-none absolute right-[max(2rem,calc(50%-30rem))] bottom-10 hidden size-52 rounded-full border-[5px] border-double border-gold opacity-60 sm:block" />
        <Stagger className="relative mx-auto max-w-5xl px-5 py-20 sm:px-8 md:py-28">
          <Item><h2 id="close" className="max-w-3xl font-serif text-5xl leading-[1.02] tracking-tight text-balance sm:text-7xl">Bring a resume and a job posting.</h2></Item>
          <Item>
            <p className="mt-6 max-w-2xl text-ink-2">
              Your resume is read by fixed rules, never sent to an AI. The report lives in your browser tab and disappears when you close it.
            </p>
          </Item>
          <Item className="mt-10"><Link href="/analyze" className={primaryButton}>Check my resume</Link></Item>
        </Stagger>
      </section>
    </ScrollMoments>
  );
}
