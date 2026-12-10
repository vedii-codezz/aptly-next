import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="font-serif text-2xl leading-none tracking-tight">
          Aptly
        </Link>
        <nav aria-label="Main" className="flex items-center gap-5 text-sm">
          <Link href="/report/sample" className="link">
            Sample report
          </Link>
          <Link href="/analyze" className="rounded-full bg-accent-fill px-4 py-2 font-medium text-on-accent transition-opacity hover:opacity-85">
            Analyze
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
