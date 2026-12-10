"use client";

import type { Availability } from "@/lib/details";

const options: { value: Availability; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Not sure" },
];

/** Three explicit states. "Not sure" keeps the requirement UNKNOWN; only "No" can fail it. */
export function AvailabilityToggle({
  name,
  legend,
  hint,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  hint?: string;
  value: Availability;
  onChange: (v: Availability) => void;
}) {
  return (
    <fieldset>
      <legend className="font-medium">{legend}</legend>
      {hint && <p className="mt-0.5 text-sm text-ink-2">{hint}</p>}
      <div className="mt-3 inline-flex border border-field">
        {options.map((o) => (
          <label
            key={o.value}
            className="relative cursor-pointer border-r border-field px-4 py-2 text-sm last:border-r-0 has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
