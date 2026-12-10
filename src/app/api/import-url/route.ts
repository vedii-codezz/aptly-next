import { NextRequest, NextResponse } from "next/server";
import { importOpportunityUrl } from "@/lib/opportunity/importer";
export const runtime = "nodejs";
export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    return NextResponse.json({ success: true, data: await importOpportunityUrl(url) });
  } catch (error) {
    const code = error instanceof Error ? error.message : "IMPORT_FAILED";
    const paste = " Paste the job description instead.";
    const messages: Record<string, string> = { INVALID_URL: "Enter a public HTTP or HTTPS link.", UNSAFE_URL: "This link can't be imported." + paste, FETCH_TIMEOUT: "This page took too long to respond." + paste, CONTENT_TOO_LARGE: "This page is too large to import safely. Career sites that load the description with JavaScript often are." + paste, UNSUPPORTED_CONTENT: "This link doesn't point to a public web page." + paste, PAGE_NOT_PUBLIC: "This page isn't publicly readable." + paste, NO_OPPORTUNITY_CONTENT: "No job description was found in the page's HTML. It may be loaded with JavaScript." + paste };
    return NextResponse.json({ success: false, code, message: messages[code] || "Aptly couldn't import this page. Paste the description instead." }, { status: code === "INVALID_URL" || code === "UNSAFE_URL" ? 400 : 422 });
  }
}
