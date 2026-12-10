"use client";

import { useEffect, useState } from "react";

export const sections = [
  { id: "story", label: "Story" },
  { id: "method", label: "Method" },
  { id: "statuses", label: "Statuses" },
  { id: "sample", label: "Sample" },
  { id: "start", label: "Start" },
];

/** Desktop-only index in the left margin. The section crossing the middle of the screen is the current one. */
export function SectionIndex() {
  const [current, setCurrent] = useState("story");
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  return (
    <nav aria-label="Sections" className="fixed top-1/2 left-6 z-30 hidden -translate-y-1/2 xl:block">
      <ol className="grid gap-2 font-mono text-xs">
        {sections.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={current === s.id ? "true" : undefined}
              className="group flex items-center gap-2 py-1 text-ink-2 aria-[current]:text-ink"
            >
              <span aria-hidden className="h-px w-4 origin-left scale-x-50 bg-rule transition-transform group-hover:scale-x-100 group-aria-[current]:scale-x-100 group-aria-[current]:bg-gold" />
              {String(i + 1).padStart(2, "0")} {s.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
