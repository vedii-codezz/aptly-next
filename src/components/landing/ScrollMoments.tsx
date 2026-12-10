"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const FULL_MOTION = "(prefers-reduced-motion: no-preference)";
// Pin only where the whole method scene fits on screen.
const PIN = `${FULL_MOTION} and (min-width: 768px) and (min-height: 760px)`;
const NO_PIN = `${FULL_MOTION} and (not ((min-width: 768px) and (min-height: 760px)))`;

/**
 * Scroll moments for the landing page. The markup's resting state is the finished state,
 * so with reduced motion (or before JS runs) everything is simply visible, and nothing pins or scrubs.
 *   [data-line] / [data-hero-after]  hero headline lines rising from their masks, then the rest of the hero
 *   [data-strike]                    the line through the 78%, landing once it's on screen
 *   [data-pin]                       the method section: pinned for 0.9 of a screen on desktop while it plays
 *     [data-scan] posting lines read → [data-lift] requirements lifted out → [data-stamp] each one stamped,
 *     with [data-step]/[data-step-num]/[data-draw-line] tracking the three steps
 *   [data-rise]                      the sample report settling into place
 *   [data-parallax]                  a decorative mark drifting at most 40px (never text)
 * Only transform and opacity are animated.
 */
export function ScrollMoments({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    const q = gsap.utils.selector(root);

    mm.add(FULL_MOTION, () => {
      gsap.timeline({ defaults: { ease: "power4.out" } })
        // y: 0 drops the pixel offset GSAP parses from the CSS mask state, so only yPercent moves the line.
        .fromTo("[data-line]", { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, duration: 0.95, stagger: 0.14 })
        .fromTo("[data-hero-after]", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power2.out" }, "-=0.55");

      const strike = q("[data-strike]")[0];
      if (strike) {
        const onScreenAtLoad = strike.getBoundingClientRect().top < innerHeight * 0.85;
        gsap.fromTo(strike, { scaleX: 0 }, {
          scaleX: 1, duration: 0.5, ease: "power3.out", delay: onScreenAtLoad ? 1.1 : 0.15,
          scrollTrigger: { trigger: strike, start: "top 85%", once: true },
        });
      }

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(el, { y: 20 }, {
          y: -20, ease: "none",
          scrollTrigger: { trigger: el.closest("section") ?? el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
        gsap.from(el, {
          y: 48, opacity: 0.4, ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 95%", end: "top 55%", scrub: 0.6 },
        });
      });
    });

    /** Read → lift out → stamp, in three equal beats. */
    const methodScene = (tl: gsap.core.Timeline) => {
      const steps = q("[data-step]");
      const nums = q("[data-step-num]");
      tl.fromTo(steps.slice(1), { opacity: 0.3 }, { opacity: 0.3, duration: 0 }, 0)
        .fromTo(q("[data-draw-line]"), { scaleY: 0 }, { scaleY: 1, ease: "none", duration: 3 }, 0)
        .fromTo(nums[0], { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.4)" }, 0)
        .fromTo(q("[data-scan]"), { scaleX: 0 }, { scaleX: 1, duration: 0.5, stagger: 0.15, ease: "power2.out" }, 0.15)
        .to(steps[1], { opacity: 1, duration: 0.2 }, 1)
        .fromTo(nums[1], { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.4)" }, 1)
        .fromTo(q("[data-lift]"), { opacity: 0, y: -28 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: "power2.out" }, 1.1)
        .to(steps[2], { opacity: 1, duration: 0.2 }, 2)
        .fromTo(nums[2], { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.4)" }, 2)
        .fromTo(q("[data-stamp]"), { opacity: 0, scale: 1.8, rotate: -12 }, { opacity: 1, scale: 1, rotate: 0, duration: 0.35, stagger: 0.12, ease: "back.out(2)" }, 2.1);
      return tl;
    };

    mm.add(PIN, () => {
      const section = q("[data-pin]")[0];
      if (section) methodScene(gsap.timeline({ scrollTrigger: { trigger: section, pin: true, start: "top top", end: "+=90%", scrub: 0.5 } }));
    });
    // Phones and short screens: the same scene scrubs past without pinning.
    mm.add(NO_PIN, () => {
      const section = q("[data-pin]")[0];
      if (section) methodScene(gsap.timeline({ scrollTrigger: { trigger: section, start: "top 70%", end: "bottom 85%", scrub: 0.5 } }));
    });

    // Triggers above were made before the pin that sits between them, so re-sort them by page position.
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, []);

  return <div ref={root}>{children}</div>;
}
