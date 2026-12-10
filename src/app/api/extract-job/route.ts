import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/gemini/client";
import { OPPORTUNITY_EXTRACTION_SYSTEM_PROMPT } from "@/lib/gemini/prompts/opportunity";
import { OpportunityExtractionSchema } from "@/lib/gemini/schemas/opportunity";

export const runtime = "nodejs";

// Matches the importer's 50k-character cap on page text.
const MAX_LISTING_CHARS = 50_000;
const responseJsonSchema = z.toJSONSchema(OpportunityExtractionSchema, { io: "input" });

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  // Only the job posting may reach Gemini. Anything else (resume, profile, details) is refused, not ignored.
  if (body && typeof body === "object" && Object.keys(body).some((k) => k !== "text")) {
    return NextResponse.json({ success: false, error: "Only the job description is accepted here." }, { status: 400 });
  }
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) {
    return NextResponse.json({ success: false, error: "Paste the job description first." }, { status: 400 });
  }
  if (text.length > MAX_LISTING_CHARS) {
    return NextResponse.json({ success: false, error: "This listing is too long. Paste only the job description." }, { status: 413 });
  }

  const gemini = getGeminiClient();
  if (!gemini) {
    return NextResponse.json(
      { success: false, offlineMode: true, error: "Requirement extraction is unavailable: GEMINI_API_KEY is not configured." },
      { status: 503 }
    );
  }

  try {
    const request = {
      model: GEMINI_MODEL,
      contents: `Extract all opportunity metadata and discrete requirements from this listing text:\n\n"""\n${text}\n"""`,
      config: {
        systemInstruction: OPPORTUNITY_EXTRACTION_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseJsonSchema,
        temperature: 0.15,
      },
    };
    // Google returns 503/429 during demand spikes; two quick retries absorb most of them.
    let result;
    for (let attempt = 0; ; attempt++) {
      try {
        result = await gemini.models.generateContent(request);
        break;
      } catch (error) {
        const status = (error as { status?: number }).status;
        if (attempt >= 2 || (status !== 503 && status !== 429)) throw error;
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      }
    }
    const parsed = OpportunityExtractionSchema.safeParse(JSON.parse(result.text ?? ""));
    if (!parsed.success) {
      console.error("[extract-job] schema mismatch", parsed.error.issues.slice(0, 5));
      return NextResponse.json({ success: false, error: "The extraction came back malformed. Try again." }, { status: 502 });
    }
    return NextResponse.json({ success: true, data: parsed.data });
  } catch (error) {
    // Logged server-side only: provider errors can carry request details.
    console.error("[extract-job] failed", error);
    return NextResponse.json({ success: false, error: "Couldn't extract requirements right now. Try again in a moment." }, { status: 502 });
  }
}
