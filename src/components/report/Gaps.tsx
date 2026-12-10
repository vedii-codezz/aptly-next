import { Item, Stagger } from "@/components/ui/Reveal";
import type { GapCategorization } from "@/types/analysis";
import type { DetailedGapItem } from "@/types/trace";

const groups: { key: keyof GapCategorization; title: string; blurb: string }[] = [
  { key: "eligibilityGaps", title: "Blocks this application", blurb: "A required condition your record contradicts." },
  { key: "applicationGaps", title: "Confirm before applying", blurb: "Required information that is missing or unverified. Unknown is not a no." },
  { key: "competitivenessGaps", title: "Would strengthen you", blurb: "Doesn't decide eligibility. Closing it makes a stronger application." },
];

export function Gaps({ gaps }: { gaps: GapCategorization }) {
  const filled = groups.filter((g) => gaps[g.key].length > 0);
  if (!filled.length) return <p className="text-ink-2">No gaps against this posting&apos;s requirements.</p>;

  return (
    <div className="grid gap-12">
      {filled.map((g) => (
        <div key={g.key}>
          <h3 className="text-lg font-medium">{g.title}</h3>
          <p className="text-sm text-ink-2">{g.blurb}</p>
          <Stagger as="ul" className="mt-4 divide-y divide-rule border-y border-rule">
            {gaps[g.key].map((gap) => (
              <GapItem key={gap.id} gap={gap} />
            ))}
          </Stagger>
        </div>
      ))}
    </div>
  );
}

function GapItem({ gap }: { gap: DetailedGapItem }) {
  return (
    <Item as="li" className="grid gap-2 py-5 md:grid-cols-[1fr_1fr] md:gap-8">
      <div>
        <p className="font-medium">{gap.title}</p>
        {gap.currentEvidence && <p className="mt-1 text-sm text-ink-2">Now: {gap.currentEvidence}</p>}
      </div>
      <p className="text-sm">
        <span className="font-mono text-xs text-ink-2">next step </span>
        {gap.nextAction}
      </p>
    </Item>
  );
}
