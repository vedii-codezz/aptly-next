/**
 * Whole-term matcher for skill names. `\b` breaks on symbols, so "C" would match inside "C++" or "C#",
 * and "C++" would never match at all. Here a term must not touch a letter, digit, "+" or "#",
 * or a "." that continues a name (so "Node" doesn't match "Node.js", and "C" doesn't match "C.NET").
 */
export function skillPattern(term: string, flags = "i") {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![A-Za-z0-9+#.])${escaped}(?![A-Za-z0-9+#])(?!\\.[A-Za-z0-9])`, flags);
}

export const mentionsSkill = (text: string, term: string) => skillPattern(term).test(text);
