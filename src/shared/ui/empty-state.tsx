import type { ReactNode } from "react";
import type { Icon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";

export interface EmptyStateProps {
  icon: Icon;
  title: string;
  description: string;
  actions?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: IconComponent,
  title,
  description,
  actions,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-16 text-center", className)}>
      <span className="flex size-20 items-center justify-center rounded-full border border-line bg-ink/3 text-signal shadow-glow-signal">
        <IconComponent size={28} />
      </span>
      <h2 className="mt-6 type-h3">{title}</h2>
      <p className="mt-2 max-w-110 text-ink-secondary type-body-m">{description}</p>
      {actions && <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}
