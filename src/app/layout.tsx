import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Instrument_Serif } from "next/font/google";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { MotionProvider } from "@/components/ui/MotionProvider";
import "./globals.css";

const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-instrument-serif" });
const sans = IBM_Plex_Sans({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--font-plex-sans" });
const mono = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-plex-mono" });

export const metadata: Metadata = {
  title: "Aptly — resume evidence, not mysterious percentages",
  description: "Match your resume to a job posting. Every requirement shows the exact line from your resume that supports it.",
};

// Runs before paint so the saved or system theme never flashes the wrong palette.
const themeScript = `document.documentElement.classList.add("js");try{var t=localStorage.getItem("aptly-theme");document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Without JS nothing animates in, so reveal states must not hide content. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}[data-reveal="stamp"]{transform:rotate(-4deg)!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-dvh bg-paper text-ink">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-accent-fill focus:px-3 focus:py-2 focus:text-on-accent">
          Skip to content
        </a>
        <MotionProvider>
          <SiteHeader />
          <main id="main">{children}</main>
        </MotionProvider>
      </body>
    </html>
  );
}
