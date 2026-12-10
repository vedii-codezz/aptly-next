"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Report } from "@/components/report/Report";
import { REPORT_STORAGE_KEY, type Report as ReportData } from "@/lib/report";

export default function ReportPage() {
  // undefined = still reading storage, null = nothing stored in this tab.
  const [report, setReport] = useState<ReportData | null | undefined>(undefined);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(REPORT_STORAGE_KEY);
      setReport(raw ? (JSON.parse(raw) as ReportData) : null);
    } catch {
      setReport(null);
    }
  }, []);

  if (report === undefined) return null;

  if (report === null) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-24 sm:px-8">
        <h1 className="font-serif text-5xl tracking-tight">No report in this tab</h1>
        <p className="mt-4 text-ink-2">
          Reports live only in the browser tab that made them. If you closed the tab or opened a link, the report is gone.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/analyze" className="rounded-full bg-ink px-5 py-2.5 font-medium text-paper hover:opacity-85">
            Start an analysis
          </Link>
          <Link href="/report/sample" className="rounded-full border border-rule px-5 py-2.5 hover:border-ink">
            See a sample report
          </Link>
        </div>
      </div>
    );
  }

  return (
    <Report
      report={report}
      notice={
        <p role="note" className="mb-10 border border-rule px-4 py-3 text-sm text-ink-2">
          This report lives only in this browser tab. It disappears when you close the tab, and there&apos;s no link to share it.
        </p>
      }
    />
  );
}
