"use client";

import { useId } from "react";
import type { DetailField, Details } from "@/lib/details";
import { fieldClass } from "@/components/ui/styles";
import { AvailabilityToggle } from "./AvailabilityToggle";

function Field({ label, value, onChange, hint, inputMode, width = "" }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  inputMode?: "decimal" | "numeric";
  width?: string;
}) {
  const id = useId();
  return (
    <div className={width}>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {hint && <p className="text-sm text-ink-2">{hint}</p>}
      <input id={id} value={value} inputMode={inputMode} onChange={(e) => onChange(e.target.value)} className={`${fieldClass} mt-2`} />
    </div>
  );
}

export function YourDetails({ fields, details, onChange }: { fields: Set<DetailField>; details: Details; onChange: (d: Details) => void }) {
  const set = <K extends keyof Details>(key: K) => (v: Details[K]) => onChange({ ...details, [key]: v });

  if (!fields.size) {
    return <p className="text-ink-2">This posting doesn&apos;t test any personal details, so there&apos;s nothing to confirm.</p>;
  }

  return (
    <div className="grid gap-8">
      <p className="text-sm text-ink-2">Filled in from your resume where we could. Leave anything blank you&apos;re not sure of. Blank stays unknown, and unknown never counts against you.</p>
      {fields.has("education") && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Degree" hint="As written, e.g. B.Tech, Bachelor of Science" value={details.degree} onChange={set("degree")} />
          <Field label="Field of study" hint="e.g. Computer Science" value={details.field} onChange={set("field")} />
        </div>
      )}
      {fields.has("graduation") && (
        <Field label="Graduation year" hint="Expected or actual" inputMode="numeric" value={details.graduationYear} onChange={set("graduationYear")} width="max-w-48" />
      )}
      {fields.has("gpa") && (
        <div className="flex flex-wrap items-end gap-4">
          <Field label="GPA" hint="From your transcript" inputMode="decimal" value={details.gpa} onChange={set("gpa")} width="w-40" />
          <Field label="Out of" hint="e.g. 10 or 4" inputMode="decimal" value={details.gpaScale} onChange={set("gpaScale")} width="w-32" />
        </div>
      )}
      {fields.has("place") && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="City you live in" value={details.city} onChange={set("city")} />
          <Field label="Country" value={details.country} onChange={set("country")} />
        </div>
      )}
      {fields.has("onSite") && (
        <AvailabilityToggle
          name="onsite"
          legend="Can you work on-site where this job is?"
          hint="Only “No” can count against you. “Not sure” leaves it unknown. Add your city above too: on-site rules check both."
          value={details.onSite}
          onChange={set("onSite")}
        />
      )}
      {fields.has("remote") && (
        <AvailabilityToggle name="remote" legend="Can you work remotely for this job?" value={details.remote} onChange={set("remote")} />
      )}
    </div>
  );
}
