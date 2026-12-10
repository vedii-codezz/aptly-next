import { ResumeDocument } from "@/types/resume";
import { StudentProfile, EducationEntry, ProjectEntry } from "@/types/profile";
import { SkillEvidence, EvidenceStrength, EvidenceItem } from "@/types/evidence";

export function createProfileFromResume(
  resume: ResumeDocument,
  existingProfile?: StudentProfile
): StudentProfile {
  // Extract candidate name from first non-empty lines or default
  const lines = resume.rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const detectedName =
    lines[0] && lines[0].length < 40 && !lines[0].includes(":")
      ? lines[0]
      : existingProfile?.name || "Candidate";

  // Extract education
  const education: EducationEntry[] = resume.education.map((edu, idx) => {
    const gpa = parseGpa(edu.gpaMentioned);

    const section = resume.sections.filter(section => section.type === "EDUCATION")[idx];
    const degree = section?.rawLines.find(line => /\b(bachelor|master|b\.?\s?tech|m\.?\s?tech|b\.?e\.?|bsc|msc|phd)\b/i.test(line)) || edu.degree || "";
    const field = degree.match(/\bin\s+(.+?)(?:\s*[|;]|$)/i)?.[1]?.trim() || "";
    return {
      id: `edu-${idx + 1}`,
      degree,
      field,
      institution: edu.institution || "University / Institute",
      // Never default: a missing year must stay UNKNOWN in the engine.
      graduationYear: edu.graduationYear,
      gpa: gpa?.value,
      gpaScale: gpa?.scale,
      isCurrent: true,
    };
  });

  // Retain an existing recorded education only; never invent a degree or field.
  if (education.length === 0) {
    if (existingProfile?.education?.length) {
      education.push(...existingProfile.education);
    }
  }

  // Extract skills with evidence mapping
  const skills: SkillEvidence[] = resume.detectedSkills.map((s) => {
    let strength: EvidenceStrength = "WEAK";
    const evidenceList: EvidenceItem[] = [];

    if (s.inProjects && s.inProjects.length > 0) {
      strength = "STRONG";
      s.inProjects.forEach((proj, pIdx) => {
        evidenceList.push({
          id: `ev-proj-${s.skill.toLowerCase()}-${pIdx}`,
          source: "project",
          title: proj,
          description: `Applied in project ${proj} with verified project implementation.`,
        });
      });
    } else if (s.sectionTypes.includes("EXPERIENCE")) {
      strength = "STRONG";
      evidenceList.push({
        id: `ev-exp-${s.skill.toLowerCase()}`,
        source: "experience",
        title: "Work Experience",
        description: `Demonstrated in professional or leadership experience.`,
      });
    } else if (s.sectionTypes.includes("EDUCATION")) {
      strength = "MODERATE";
      evidenceList.push({
        id: `ev-edu-${s.skill.toLowerCase()}`,
        source: "education",
        title: "Academic Coursework",
        description: `Mentioned in academic curriculum.`,
      });
    } else {
      strength = "WEAK";
      evidenceList.push({
        id: `ev-claim-${s.skill.toLowerCase()}`,
        source: "resume",
        title: "Skills Section",
        description: `Listed in technical competencies without direct project link.`,
      });
    }

    return {
      skill: s.skill,
      claimed: true,
      evidenceStrength: strength,
      category: "other",
      evidence: evidenceList,
    };
  });

  // Extract projects
  const projects: ProjectEntry[] = resume.projects.map((p, idx) => ({
    id: `proj-${idx + 1}`,
    title: p.title,
    techStack: p.technologies,
    description: p.bullets.map((b) => b.rawText).join(" "),
    highlights: p.bullets.map((b) => b.rawText),
  }));

  // Build unknown fields
  const unknownFields: string[] = [];
  if (!education.some((e) => e.gpa !== undefined && e.gpa !== null)) {
    unknownFields.push("CGPA / GPA");
  }

  return {
    id: `profile-${Date.now()}`,
    name: detectedName,
    headline: existingProfile?.headline || "Student & Developer",
    rawBio: resume.rawText,
    education,
    skills,
    projects,
    experience: existingProfile?.experience || [],
    certifications: existingProfile?.certifications || [],
    achievements: existingProfile?.achievements || [],
    links: {
      github:
        resume.links.find((l) => (typeof l === "string" ? l : l.url || "").toLowerCase().includes("github"))?.url ||
        existingProfile?.links.github,
      linkedin:
        resume.links.find((l) => (typeof l === "string" ? l : l.url || "").toLowerCase().includes("linkedin"))?.url ||
        existingProfile?.links.linkedin,
      portfolio:
        resume.links.find(
          (l) =>
            !(typeof l === "string" ? l : l.url || "").toLowerCase().includes("github") &&
            !(typeof l === "string" ? l : l.url || "").toLowerCase().includes("linkedin")
        )?.url || existingProfile?.links.portfolio,
    },
    unknownFields,
  };
}

/** Reads "8.7 / 10", "3.8 out of 4.0" or a bare "8.7". A bare number keeps an unknown scale. */
export function parseGpa(text?: string): { value: number; scale?: number } | undefined {
  if (!text) return undefined;
  const pair = text.match(/(\d+(?:\.\d+)?)\s*(?:\/|out of)\s*(\d+(?:\.\d+)?)/i);
  if (pair) return { value: parseFloat(pair[1]), scale: parseFloat(pair[2]) };
  const single = text.match(/\d+(?:\.\d+)?/);
  return single ? { value: parseFloat(single[0]) } : undefined;
}
