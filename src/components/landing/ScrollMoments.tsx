"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll moments for the landing page. The markup's resting state is the finished state,
 * so with reduced motion (or before JS runs) everything is simply visible.
 *   [data-strike]       a line drawn through the percentage, scrubbed by scroll
 *   [data-ledger-row]   rows that replace it, revealed in sequence
 *   [data-draw-line]    the "how it works" spine, drawn top to bottom
 *   [data-rise]         the sample report settling into place
 *   [data-line]         hero headline lines, rising from behind their masks on load
 *   [data-hero-after]   hero text that follows the headline
 *   [data-step-num]     how-it-works numbers, ticking in as the drawn line reaches them
 *   [data-parallax]     one decorative element per section, drifting at most 40px (never text)
 * Only transform and opacity are animated. The CSS keeps hero lines masked until this runs.
 */
export function ScrollMoments({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const hero = gsap.timeline({ defaults: { ease: "power4.out" } });
      hero
        // y: 0 drops the pixel offset GSAP parses from the CSS mask state, so only yPercent moves the line.
        .fromTo("[data-line]", { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, duration: 0.95, stagger: 0.14 })
        .fromTo("[data-hero-after]", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power2.out" }, "-=0.55");

      gsap.utils.toArray<HTMLElement>("[data-step-num]").forEach((el) => {
        gsap.fromTo(el, { opacity: 0, scale: 0.4 }, {
          opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2.4)",
          scrollTrigger: { trigger: el, start: "top 65%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(el, { y: 20 }, {
          y: -20, ease: "none",
          scrollTrigger: { trigger: el.closest("section") ?? el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      const strike = root.current!.querySelector("[data-strike]");
      if (strike) {
        gsap.fromTo(strike, { scaleX: 0 }, {
          scaleX: 1, ease: "none",
          scrollTrigger: { trigger: "[data-percentage]", start: "top 75%", end: "top 35%", scrub: 0.6 },
        });
      }
      const rows = gsap.utils.toArray<HTMLElement>("[data-ledger-row]");
      if (rows.length) {
        gsap.from(rows, {
          opacity: 0, y: 18, duration: 0.6, ease: "power2.out", stagger: 0.18,
          scrollTrigger: { trigger: rows[0], start: "top 80%", once: true },
        });
      }
      const line = root.current!.querySelector("[data-draw-line]");
      if (line) {
        gsap.fromTo(line, { scaleY: 0 }, {
          scaleY: 1, ease: "none",
          scrollTrigger: { trigger: line, start: "top 70%", end: "bottom 60%", scrub: 0.6 },
        });
      }
      gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
        gsap.from(el, {
          y: 48, opacity: 0.4, ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 95%", end: "top 55%", scrub: 0.6 },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return <div ref={root}>{children}</div>;
}
