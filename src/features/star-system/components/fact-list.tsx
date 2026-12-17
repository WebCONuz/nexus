import { cn } from "@/shared/lib/cn";

interface FactListProps {
  /** Facts without a value are left out. */
  facts: readonly { label: string; value: string | undefined }[];
  className?: string;
}

export function FactList({ facts, className }: FactListProps) {
  const known = facts.filter(({ value }) => value !== undefined);
  if (known.length === 0) return null;
  return (
    <dl className={cn("divide-y divide-line-subtle", className)}>
      {known.map(({ label, value }) => (
        <div key={label} className="flex justify-between gap-4 py-2.5">
          <dt className="text-ink-muted type-body-s">{label}</dt>
          <dd className="text-right type-data-s">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
