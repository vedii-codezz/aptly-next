"use client";

import { useId, useState } from "react";
import type { Opportunity } from "@/types/opportunity";
import { fieldClass, secondaryButton } from "@/components/ui/styles";

type Source = NonNullable<Opportunity["source"]>;

export function JobInput({
  value,
  onChange,
  onSource,
}: {
  value: string;
  onChange: (text: string) => void;
  onSource: (source: Source | undefined) => void;
}) {
  const id = useId();
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ tone: "info" | "error"; text: string } | null>(null);

  async function importUrl() {
    if (!url.trim()) return;
    setBusy(true);
    setStatus({ tone: "info", text: "Fetching the page…" });
    try {
      const res = await fetch("/api/import-url", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: url.trim() }) });
      const body = await res.json();
      if (!body.success) throw new Error(body.message || "That page couldn't be imported. Paste the description instead.");
      onChange(body.data.text);
      onSource({ type: "url", originalUrl: body.data.sourceUrl, resolvedUrl: body.data.resolvedUrl, title: body.data.title, importedAt: body.data.importedAt });
      setStatus({ tone: "info", text: `Imported ${body.data.title ? `“${body.data.title}”` : "the page"}. Check the text below.` });
    } catch (e) {
      setStatus({ tone: "error", text: e instanceof Error ? e.message : "That page couldn't be imported. Paste the description instead." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex min-h-10 items-center">
        <label htmlFor={id} className="text-lg font-medium">
          The job
        </label>
      </div>
      <div className="mt-3 flex h-10 gap-2">
        <label htmlFor={`${id}-url`} className="sr-only">
          Job posting link
        </label>
        <input
          id={`${id}-url`}
          type="url"
          inputMode="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void importUrl();
            }
          }}
          placeholder="https://… link to a public job posting"
          className={`${fieldClass} h-10 min-w-0 py-0 text-sm`}
        />
        <button type="button" onClick={importUrl} disabled={busy || !url.trim()} className={`${secondaryButton} h-10 shrink-0 py-0 text-sm`}>
          {busy ? "Importing…" : "Import"}
        </button>
      </div>
      <textarea
        id={id}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          if (!e.target.value) onSource(undefined);
        }}
        placeholder="…or paste the full job description here."
        aria-describedby={`${id}-status`}
        className={`${fieldClass} mt-3 h-64 resize-y font-mono text-[13px] leading-relaxed lg:h-[20.75rem]`}
      />
      <p id={`${id}-status`} role="status" className={`mt-2 min-h-5 text-sm ${status?.tone === "error" ? "text-failed" : "text-ink-2"}`}>
        {status?.text}
      </p>
    </div>
  );
}
