import { demoResumeRawText } from "../src/data/demo/demoResume";

export const RESUME = demoResumeRawText;

export const JOB = `Software Intern, Example Labs
Requirements:
Bachelor's degree in Computer Science or a related field.
Minimum CGPA of 8.0 / 10.
Strong Python skills.
Experience with Kubernetes.
Must work on-site in Bengaluru.`;

/** What Gemini would return for JOB. Served by the test, so no key or network is needed. */
export const EXTRACTION = {
  title: "Software Intern",
  organization: "Example Labs",
  type: "INTERNSHIP",
  location: "Bengaluru, India",
  description: "Software internship.",
  requirements: [
    { id: "r1", title: "Bachelor's in Computer Science", category: "EDUCATION", importance: "MANDATORY", sourceText: "Bachelor's degree in Computer Science or a related field.", normalizedValue: { degreeLevels: ["bachelor"], fieldsOfStudy: ["computer science"] } },
    { id: "r2", title: "CGPA 8.0 / 10", category: "GPA", importance: "MANDATORY", sourceText: "Minimum CGPA of 8.0 / 10.", normalizedValue: { minGpa: 8, gpaScale: 10 } },
    { id: "r3", title: "Python", category: "SKILL", importance: "MANDATORY", sourceText: "Strong Python skills.", normalizedValue: { requiredSkills: ["Python"] } },
    { id: "r4", title: "Kubernetes", category: "SKILL", importance: "MANDATORY", sourceText: "Experience with Kubernetes.", normalizedValue: { requiredSkills: ["Kubernetes"] } },
    { id: "r5", title: "On-site in Bengaluru", category: "LOCATION", importance: "MANDATORY", sourceText: "Must work on-site in Bengaluru.", normalizedValue: { locations: ["Bengaluru"], isRemote: false } },
  ],
  extractionConfidence: "HIGH",
  ambiguousClauses: [],
};
