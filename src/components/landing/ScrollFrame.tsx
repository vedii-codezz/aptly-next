"use client";

import { useEffect, useRef, useState } from "react";

/** A box that scrolls on its own from 768px up and flows inline below that. Focusable only while it scrolls. */
export function ScrollFrame({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const el = ref.current!;
    const check = () => setScrolls(el.scrollHeight > el.clientHeight + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      tabIndex={scrolls ? 0 : undefined}
      className="px-5 py-8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink sm:px-8 md:max-h-[72vh] md:overflow-y-auto"
    >
      {children}
    </div>
  );
}
