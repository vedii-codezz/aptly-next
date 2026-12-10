# Aptly

Match a resume to a job posting without a mysterious percentage. Every requirement in the posting sits next to the exact line from your resume that answers it, and a fixed set of TypeScript rules decides each status.

Gemini does one job: it reads the job posting and lists its requirements. It never sees your resume and never decides a score.

## How a report is decided

```text
JOB POSTING ─► Gemini extracts requirements ─► you review them
RESUME ──────► deterministic parser ─────────► you confirm "Your details"
                                │
                                ▼
                 DETERMINISTIC RULES (no AI)
                                │
     verdict · requirement ledger · gaps · ATS issues · resume fixes
```

| Status | Meaning |
|---|---|
| MATCHED | Evidence satisfies the requirement |
| PARTIAL | Evidence exists but is incomplete |
| FAILED | Evidence contradicts a rule |
| UNKNOWN | Not enough evidence. Not found is not the same as not having it |

Two separate questions:

- **Eligibility: can I apply?** Only mandatory **degree, GPA, graduation year and location/availability** requirements can make you ineligible. UNKNOWN never becomes FAILED, and "Not sure" about on-site work stays unknown.
- **Fit: how strong is the application?** Skills and experience. A required skill your resume never mentions is a fit gap and appears under resume fixes ("add it if you have it"). It never makes you ineligible.

GPAs on different scales (3.8/4 against 8.0/10) stay UNKNOWN: there is no standard conversion.

## Case file 001

`ILLUSTRATIVE EXAMPLE`, reproduced exactly by `tests/test-skills-decision.ts`.

Posting: CGPA ≥ 8.0 (required) · Bachelor's in Computer Science (required) · JavaScript (required) · React (preferred) · Docker (required).
Resume: B.Tech in Computer Science, CGPA 9.16, a React and JavaScript project, no mention of Docker.

```text
CGPA         MATCHED
Degree       MATCHED
JavaScript   MATCHED
React        MATCHED
Docker       UNKNOWN   required, never mentioned: a fit gap, not a disqualifier

ELIGIBILITY  YOU CAN APPLY
FIX          Docker: add it if you have it, with a project that shows it in use
```

## Run it

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY
npm run dev
```

Without `GEMINI_API_KEY`, the sample report works and the analyze page explains that job reading is switched off.

Job links: Aptly imports public HTML postings with SSRF protection (DNS checks on every redirect, private and reserved addresses blocked, 750 KB cap, timeouts). Pages that draw their description with JavaScript can't be imported; paste the description instead.

## Checks

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

Reports live in `sessionStorage`: they disappear when the tab closes and can't be shared by link.
