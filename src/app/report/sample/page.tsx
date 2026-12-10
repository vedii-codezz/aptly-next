import type { Metadata } from "next";
import { Report } from "@/components/report/Report";
import { getSampleReport } from "@/lib/sampleReport";

export const metadata: Metadata = { title: "Sample report · Aptly" };

export default function SampleReportPage() {
  return (
    <Report
      report={getSampleReport()}
      notice={
        <p className="mb-10 border border-rule px-4 py-3 text-sm text-ink-2">
          A sample report: a fictional student against a fictional internship. Every status below was computed by the same rules your report uses.
        </p>
      }
    />
  );
}
