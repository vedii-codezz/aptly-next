"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

const random = () => {
  const n = 12 + Math.floor(Math.random() * 87);
  return n === 78 ? 41 : n;
};

/** Hover, focus or tap: the score shuffles through numbers that mean just as little, then gets struck out again. */
export function PercentFlicker() {
  const [shown, setShown] = useState(78);
  const [struck, setStruck] = useState(true);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const busy = useRef(false);
  const reduce = useReducedMotion();
  useEffect(() => () => clearInterval(timer.current), []);

  // Reduced motion: no shuffle, a click just swaps in another number (and back) at once.
  const flicker = (fromClick = false) => {
    if (busy.current) return;
    if (reduce) { if (fromClick) setShown((s) => (s === 78 ? random() : 78)); return; }
    busy.current = true;
    setStruck(false);
    let ticks = 0;
    timer.current = setInterval(() => {
      if (++ticks < 12) return setShown(random());
      clearInterval(timer.current);
      setShown(78);
      setStruck(true);
      busy.current = false;
    }, 55);
  };

  return (
    <div>
      <button
        type="button"
        data-percentage
        onPointerEnter={(e) => e.pointerType === "mouse" && flicker()}
        onClick={() => flicker(true)}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && flicker()}
        className="relative inline-block cursor-pointer font-serif text-8xl leading-none text-ink-2 tabular-nums sm:text-9xl"
      >
        <span data-score>{shown}%</span>
        <span className="sr-only"> match score, struck out. Activate to shuffle it.</span>
        <span
          aria-hidden
          className={`absolute top-1/2 -right-2 -left-2 origin-left transition-transform ease-out ${struck ? "scale-x-100 duration-300" : "scale-x-0 duration-75"}`}
        >
          <span data-strike className="block h-1.5 origin-left -rotate-6 bg-accent-fill" />
        </span>
      </button>
      <p className="mt-3 max-w-xs font-mono text-xs text-ink-2">An illustrative match score. It can&apos;t say which requirement you&apos;re missing, or what to fix first. Hover or tap it.</p>
    </div>
  );
}
