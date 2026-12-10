import { evaluateEligibility } from "@/lib/eligibility/engine";
import { buildStrategyPlan } from "@/lib/improvement/engine";
import { evaluateResumeFit } from "@/lib/resume/engine";
import { evaluateATSFit } from "@/lib/ats/engine";
import type { AnalysisResult } from "@/types/analysis";
import type { ATSAnalysisResult } from "@/types/ats";
import type { StrategyPlan } from "@/types/improvement";
import type { Opportunity } from "@/types/opportunity";
import type { StudentProfile } from "@/types/profile";
import type { ResumeDocument, ResumeFitAnalysis } from "@/types/resume";

export interface Report {
  createdAt: string;
  opportunity: Opportunity;
  analysis: AnalysisResult;
  resumeFit: ResumeFitAnalysis;
  ats: ATSAnalysisResult;
  strategy: StrategyPlan;
}

/** Every number and status in a report comes from these deterministic engines; Gemini output only shapes `opportunity`. */
export function buildReport(profile: StudentProfile, opportunity: Opportunity, resume: ResumeDocument): Report {
  const analysis = evaluateEligibility(profile, opportunity);
  return {
    createdAt: new Date().toISOString(),
    opportunity,
    analysis,
    resumeFit: evaluateResumeFit(analysis, profile, resume),
    ats: evaluateATSFit(analysis, profile, resume),
    strategy: buildStrategyPlan(analysis, opportunity, profile),
  };
}

export const REPORT_STORAGE_KEY = "aptly:report";
