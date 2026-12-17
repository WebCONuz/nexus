import { messages } from "@/shared/i18n";
import type { Icon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";

export interface AchievementBadgeProps {
  name: string;
  requirement?: string;
  icon: Icon;
  unlocked: boolean;
  progress?: number;
  className?: string;
}

export function AchievementBadge({
  name,
  requirement,
  icon: IconComponent,
  unlocked,
  progress,
  className,
}: AchievementBadgeProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-4.5 rounded-[18px] border bg-surface p-4.5",
        unlocked ? "border-violet/30" : "border-line-subtle",
        className,
      )}
    >
      <span
        className={cn(
          "relative flex size-16 shrink-0 items-center justify-center",
          unlocked ? "text-violet" : "text-ink-muted opacity-60",
        )}
      >
        <svg viewBox="0 0 64 64" fill="none" aria-hidden className="absolute inset-0">
          <path
            d="M32 3 57 17.5v29L32 61 7 46.5v-29L32 3Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M32 11 50 21.5v21L32 53 14 42.5v-21L32 11Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeOpacity="0.4"
          />
        </svg>
        <IconComponent size={24} className={cn("relative", unlocked && "text-ink")} />
      </span>
      <div>
        <p className={cn("type-label-m", !unlocked && "text-ink-secondary")}>{name}</p>
        {requirement && <p className="mt-0.5 type-label-s text-ink-muted">{requirement}</p>}
        <p className={cn("mt-1 type-data-s", unlocked ? "text-violet" : "text-ink-muted")}>
          {unlocked
            ? messages.achievements.unlocked
            : [messages.achievements.locked, progress !== undefined && `${progress}%`]
                .filter(Boolean)
                .join(" · ")}
        </p>
      </div>
    </div>
  );
}
