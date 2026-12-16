import { cn } from "@/shared/lib/cn";

/** Shimmering placeholder. Static under reduced motion. Decorative: label the region around it. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "animate-shimmer rounded-sm bg-ink/6 bg-[linear-gradient(100deg,transparent_30%,rgb(107_117_245/0.16)_50%,transparent_70%)] bg-[length:200%_100%] motion-reduce:animate-none",
        className,
      )}
    />
  );
}

export function ObjectCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "h-105 overflow-hidden rounded-[22px] border border-line-subtle bg-surface",
        className,
      )}
    >
      <Skeleton className="h-1/2 rounded-none" />
      <div className="space-y-3 p-4.5">
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  );
}
