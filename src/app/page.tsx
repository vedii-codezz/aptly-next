import Link from "next/link";
import { FilterableSample } from "@/components/landing/FilterableSample";
import { MagneticCta } from "@/components/landing/MagneticCta";
import { PercentFlicker } from "@/components/landing/PercentFlicker";
import { ScrollMoments } from "@/components/landing/ScrollMoments";
import { SectionIndex } from "@/components/landing/SectionIndex";
import { TryTheRules } from "@/components/landing/TryTheRules";
import { ReadingProgress } from "@/components/report/ReadingProgress";
import { StatusMark } from "@/components/report/marks";
import { Item, Stagger } from "@/components/ui/Reveal";
import { secondaryButton } from "@/components/ui/styles";
import { getSampleReport } from "@/lib/sampleReport";

const steps = [
  { title: "Gemini reads the job posting", body: "Only the posting. It lists each requirement and quotes the line it came from. It never sees your resume and never scores anything." },
  { title: "You check what it read", body: "Change how much a requirement matters, remove anything it got wrong, and add what your resume doesn't say, like your GPA." },
  { title: "Fixed rules decide every status", body: "The same TypeScript rules run every time, and each row shows the rule it applied." },
];

export default function Home() {
  const sample = getSampleReport();
  const { analysis, resumeFit, strategy, opportunity } = sample;
  // The method scene uses four real rows from the sample: one line of the posting each, then the status the rules gave it.
  const scene = ["req-3", "req-5", "req-6", "req-7"].map((id) => analysis.evaluatedRequirements.find((r) => r.id === id)!);

  return (
    <ScrollMoments>
      <SectionIndex />
      <ReadingProgress className="xl:hidden" />

      {/* 01 Story */}
      <section id="story" aria-labelledby="story-title">
        <div className="mx-auto grid max-w-5xl gap-14 px-5 pt-16 pb-20 sm:px-8 sm:pt-24 sm:pb-24 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p data-hero-after className="font-mono text-sm text-ink-2">For students, new grads and career switchers</p>
            {/* Each line rises from behind its own mask. */}
            <h1 id="story-title" className="mt-5 max-w-4xl font-serif text-6xl leading-[0.98] tracking-tight sm:text-8xl">
              <span className="block overflow-hidden pb-[0.1em]"><span data-line className="block">No mysterious </span></span>
              <span className="-mt-[0.1em] block overflow-hidden pb-[0.1em]"><span data-line className="block">percentages.</span></span>
            </h1>
            <p data-hero-after className="mt-7 max-w-2xl text-lg text-ink-2 sm:text-xl">
              Aptly puts every requirement in a job posting next to the line in your resume that answers it. Fixed rules decide each one, and you can check every decision.
            </p>
            <div data-hero-after className="mt-10 flex flex-wrap items-center gap-3">
              <MagneticCta href="/analyze">Check my resume</MagneticCta>
              <Link href="#sample" className={secondaryButton}>Scroll a sample report</Link>
            </div>
          </div>
          <div data-hero-after>
            <PercentFlicker />
          </div>
        </div>
      </section>

      {/* 02 Method: the one pinned moment (desktop, full motion). The markup is its finished state. */}
      <section id="method" data-pin aria-labelledby="how" className="overflow-x-clip border-y border-rule bg-paper-2">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 md:py-20">
          <h2 id="how" className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">How a report is decided</h2>
          <p className="mt-3 max-w-2xl text-ink-2">The AI reads. It doesn&apos;t judge.</p>

          <div className="mt-10 grid gap-10 md:grid-cols-[0.85fr_1.15fr] md:gap-12">
            <ol className="relative grid content-start gap-8 pl-10 sm:pl-14">
              <span data-draw-line aria-hidden className="absolute top-2 bottom-2 left-[11px] w-0.5 origin-top bg-gold sm:left-[15px]" />
              {steps.map((s, i) => (
                <li key={s.title} data-step className="relative">
                  <span data-step-num aria-hidden className="absolute top-0.5 -left-10 grid size-6 place-items-center border border-ink bg-paper font-mono text-xs sm:-left-14 sm:size-8 sm:text-sm">
                    {i + 1}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl">{s.title}</h3>
                  <p className="mt-2 text-ink-2">{s.body}</p>
                </li>
              ))}
            </ol>

            <div className="min-w-0">
              <figure className="border border-ink bg-paper p-4 sm:p-5">
                <figcaption className="font-mono text-xs text-ink-2">The posting, as Gemini reads it</figcaption>
                <ol className="mt-3 grid gap-2 font-mono text-[13px] leading-relaxed">
                  {scene.map((r, i) => (
                    <li key={r.id} className="relative flex gap-2">
                      <span aria-hidden className="text-ink-2">{i + 1}</span>
                      <span className="relative min-w-0 break-words">
                        <span data-scan aria-hidden className="absolute -inset-x-1 inset-y-0 origin-left bg-gold/30" />
                        <span className="relative">{r.sourceText}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </figure>
              <p className="mt-5 font-mono text-xs text-ink-2">What it lifted out, and what the rules decided</p>
              <ol className="mt-2 grid gap-2 sm:grid-cols-2">
                {scene.map((r, i) => (
                  <li key={r.id} data-lift className="grid content-start gap-1.5 border border-rule bg-paper px-3 py-2.5">
                    <span className="text-sm"><span aria-hidden className="mr-1.5 font-mono text-xs text-ink-2">{i + 1}</span>{r.title}</span>
                    <span data-stamp className="inline-block origin-left"><StatusMark status={r.status} /></span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 03 Statuses: the rules, live */}
      <section id="statuses" aria-labelledby="try" className="mx-auto max-w-5xl px-5 py-16 sm:px-8 md:py-24">
        <Stagger>
          <Item><h2 id="try" className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">Fixed rules, not vibes</h2></Item>
          <Item>
            <p className="mt-4 max-w-2xl text-ink-2">
              Only hard rules decide whether you can apply: degree, GPA, graduation year and where you can work. Skills decide how strong you are, and never make you ineligible. Change an answer for the demo student and watch the same rules decide again.
            </p>
          </Item>
        </Stagger>
        <div className="mt-10">
          <TryTheRules />
        </div>
      </section>

      {/* 04 Sample: the status key filters a real report */}
      <section id="sample" aria-labelledby="sample-title" className="border-t border-rule">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 md:py-24">
          <Stagger>
            <Item><h2 id="sample-title" className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">A real report, on demo data</h2></Item>
            <Item>
              <p className="mt-4 mb-10 max-w-2xl text-ink-2">
                A fictional student against a fictional internship, decided by the same rules your report uses.<span className="hidden md:inline"> Scroll inside the page below.</span>
              </p>
            </Item>
          </Stagger>
          <FilterableSample report={{ analysis, resumeFit, strategy, opportunity }} />
          <p className="mt-8">
            <Link href="/report/sample" className="link">
              Open the full sample report, with gaps, applicant tracking and resume fixes
            </Link>
          </p>
        </div>
      </section>

      {/* 05 Start */}
      <section id="start" aria-labelledby="close" className="relative overflow-hidden border-t border-ink">
        <div data-parallax aria-hidden className="pointer-events-none absolute right-[max(2rem,calc(50%-30rem))] bottom-10 hidden size-52 rounded-full border-[5px] border-double border-gold opacity-60 sm:block" />
        <Stagger className="relative mx-auto max-w-5xl px-5 py-20 sm:px-8 md:py-24">
          <Item><h2 id="close" className="max-w-3xl font-serif text-5xl leading-[1.02] tracking-tight text-balance sm:text-7xl">Bring a resume and a job posting.</h2></Item>
          <Item>
            <p className="mt-6 max-w-2xl text-ink-2">
              Your resume is read by fixed rules, never sent to an AI. The report lives in your browser tab and disappears when you close it.
            </p>
          </Item>
          <Item className="mt-10"><MagneticCta href="/analyze">Check my resume</MagneticCta></Item>
        </Stagger>
      </section>
    </ScrollMoments>
  );
}
