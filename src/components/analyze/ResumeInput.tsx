"use client";

import { useId, useRef, useState } from "react";
import { parseDocumentFile } from "@/lib/file-parsing/extractText";
import { fieldClass, secondaryButton } from "@/components/ui/styles";

export const MIN_RESUME_CHARS = 20;

export function ResumeInput({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ tone: "info" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function readFile(file: File) {
    setBusy(true);
    setStatus({ tone: "info", text: `Reading ${file.name}…` });
    const result = await parseDocumentFile(file);
    setBusy(false);
    const text = result.text?.trim() ?? "";
    if (result.success && text.length >= MIN_RESUME_CHARS) {
      onChange(text);
      setStatus({ tone: "info", text: `Read ${text.length.toLocaleString("en")} characters from ${file.name}. Check the text below.` });
    } else {
      setStatus({
        tone: "error",
        text: result.success
          ? `${file.name} has almost no readable text. If it's a scanned image, paste your resume text instead.`
          : result.error || "That file couldn't be read. Paste your resume text instead.",
      });
    }
  }

  return (
    <div>
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-3">
        <label htmlFor={id} className="text-lg font-medium">
          Your resume
        </label>
        <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={`${secondaryButton} py-1.5 text-sm`}>
          {busy ? "Reading…" : "Upload PDF, DOCX or TXT"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void readFile(file);
          }}
        />
      </div>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste your resume text here, or upload a file."
        aria-describedby={`${id}-status`}
        className={`${fieldClass} mt-3 h-80 resize-y font-mono text-[13px] leading-relaxed lg:h-96`}
      />
      <p id={`${id}-status`} role="status" className={`mt-2 min-h-5 text-sm ${status?.tone === "error" ? "text-failed" : "text-ink-2"}`}>
        {status?.text}
      </p>
    </div>
  );
}
