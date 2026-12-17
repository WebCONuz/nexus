"use client";

import type { Fact } from "@/entities/core";
import { useUnits } from "@/features/settings";
import { convertDistances } from "@/shared/lib/units";
import { StatCard } from "@/shared/ui";

/** Figures of a galaxy, with its distances in the chosen unit. */
export function GalaxyStats({ stats }: { stats: readonly Fact[] }) {
  const unit = useUnits();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stats.map(({ label, value }) => (
        <StatCard key={label} label={label} value={convertDistances(value, unit)} />
      ))}
    </div>
  );
}
