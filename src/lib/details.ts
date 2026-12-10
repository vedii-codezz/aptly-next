import type { Opportunity } from "@/types/opportunity";
import type { StudentProfile } from "@/types/profile";

export type Availability = "yes" | "no" | "unsure";

/** What the candidate confirms in the review step. Blank strings mean "unknown", never a default. */
export interface Details {
  degree: string;
  field: string;
  graduationYear: string;
  gpa: string;
  gpaScale: string;
  city: string;
  country: string;
  onSite: Availability;
  remote: Availability;
}

export type DetailField = "education" | "graduation" | "gpa" | "place" | "onSite" | "remote";

const onSiteText = /on[- ]site|in[- ]person/i;

/** Only ask what this posting's requirements actually test. */
export function relevantFields(opportunity: Opportunity): Set<DetailField> {
  const fields = new Set<DetailField>();
  for (const r of opportunity.requirements) {
    if (r.category === "EDUCATION") fields.add("education");
    if (r.category === "GRADUATION") fields.add("graduation");
    if (r.category === "GPA") fields.add("gpa");
    if (r.category === "LOCATION") {
      if (r.normalizedValue?.locations?.length) fields.add("place");
      if (r.normalizedValue?.isRemote === true) fields.add("remote");
      if (r.normalizedValue?.isRemote === false || onSiteText.test(r.sourceText)) fields.add("onSite");
    }
  }
  return fields;
}

const toAvailability = (v?: boolean): Availability => (v === true ? "yes" : v === false ? "no" : "unsure");
const fromAvailability = (v: Availability) => (v === "yes" ? true : v === "no" ? false : undefined);
const num = (v: string) => {
  const n = Number(v.trim());
  return v.trim() && Number.isFinite(n) && n > 0 ? n : undefined;
};

export function detailsFromProfile(profile: StudentProfile): Details {
  const edu = profile.education[0];
  return {
    degree: edu?.degree ?? "",
    field: edu?.field ?? "",
    graduationYear: edu?.graduationYear ? String(edu.graduationYear) : "",
    gpa: edu?.gpa !== undefined ? String(edu.gpa) : "",
    gpaScale: edu?.gpaScale ? String(edu.gpaScale) : "10",
    city: profile.location?.city ?? "",
    country: profile.location?.country ?? "",
    onSite: toAvailability(profile.location?.isOnSiteAvailable),
    remote: toAvailability(profile.location?.isRemoteOk),
  };
}

export function applyDetails(profile: StudentProfile, d: Details): StudentProfile {
  const [first, ...rest] = profile.education;
  const hasEducation = first || d.degree.trim() || d.field.trim() || d.graduationYear.trim() || d.gpa.trim();
  const gpa = num(d.gpa);
  const education = hasEducation
    ? [
        {
          ...first,
          id: first?.id ?? "edu-1",
          institution: first?.institution ?? "",
          isCurrent: first?.isCurrent ?? true,
          degree: d.degree.trim(),
          field: d.field.trim(),
          graduationYear: num(d.graduationYear),
          gpa,
          gpaScale: gpa !== undefined ? num(d.gpaScale) : undefined,
        },
        ...rest,
      ]
    : [];
  return {
    ...profile,
    education,
    location: {
      ...profile.location,
      city: d.city.trim() || undefined,
      country: d.country.trim() || undefined,
      isOnSiteAvailable: fromAvailability(d.onSite),
      isRemoteOk: fromAvailability(d.remote),
    },
  };
}
