import { messages } from "@/shared/i18n";
import { ArrowRightIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { getPageItems } from "./pagination-items";

export interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  className?: string;
}

const itemClass =
  "type-data-m flex size-9.5 items-center justify-center rounded-full transition-colors duration-fast disabled:opacity-38";

export function Pagination({ page, pageCount, onPageChange, className }: PaginationProps) {
  return (
    <nav
      aria-label={messages.common.pagination}
      className={cn("flex items-center gap-1.5", className)}
    >
      <button
        type="button"
        aria-label={messages.common.previousPage}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className={cn(itemClass, "border border-line hover:bg-ink/8")}
      >
        <ArrowRightIcon className="rotate-180" />
      </button>
      {getPageItems(page, pageCount).map((item) =>
        typeof item === "number" ? (
          <button
            key={item}
            type="button"
            aria-label={messages.common.page(item)}
            aria-current={item === page ? "page" : undefined}
            onClick={() => onPageChange(item)}
            className={cn(
              itemClass,
              item === page ? "bg-ink/14 text-ink" : "text-ink-muted hover:text-ink",
            )}
          >
            {item}
          </button>
        ) : (
          <span key={item} aria-hidden className={cn(itemClass, "text-ink-muted")}>
            …
          </span>
        ),
      )}
      <button
        type="button"
        aria-label={messages.common.nextPage}
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
        className={cn(itemClass, "border border-line hover:bg-ink/8")}
      >
        <ArrowRightIcon />
      </button>
    </nav>
  );
}
