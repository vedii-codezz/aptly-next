import { defaultStudentProfile } from "@/data/demo/defaultProfile";
import { defaultDemoResumeDocument } from "@/data/demo/demoResume";
import { sampleOpportunities } from "@/data/demo/opportunities";
import { buildReport } from "@/lib/report";

export function getSampleReport() {
  return buildReport(defaultStudentProfile, sampleOpportunities[0], defaultDemoResumeDocument);
}
