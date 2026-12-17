import type { Fact } from "@/entities/core";
import { cn } from "@/shared/lib/cn";

interface FactListProps {
  facts: readonly Fact[];
  className?: string;
}

export function FactList({ facts, className }: FactListProps) {
  return (
    <dl className={cn("divide-y divide-line-subtle", className)}>
      {facts.map(({ label, value }) => (
        <div key={label} className="flex justify-between gap-4 py-2.5">
          <dt className="text-ink-muted type-body-s">{label}</dt>
          <dd className="text-right type-data-s">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
