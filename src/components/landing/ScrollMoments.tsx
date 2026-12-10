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
 */
export function ScrollMoments({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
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
