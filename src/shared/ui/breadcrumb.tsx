import Link from "next/link";
import { Fragment } from "react";
import { messages } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

/** The last item is the current page. */
export function Breadcrumb({
  items,
  className,
}: {
  items: readonly BreadcrumbItem[];
  className?: string;
}) {
  return (
    <nav aria-label={messages.common.breadcrumb} className={cn("max-w-full", className)}>
      <ol className="scrollbar-none inline-flex max-w-full items-center gap-2.5 overflow-x-auto rounded-full border border-line bg-canvas/50 px-4 py-2 type-label-s text-ink-secondary backdrop-blur-md">
        {items.map((item, index) => (
          <Fragment key={item.label}>
            {index > 0 && <li aria-hidden>/</li>}
            <li className="shrink-0">
              {item.href && index < items.length - 1 ? (
                <Link href={item.href} className="transition-colors duration-fast hover:text-ink">
                  {item.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-ink">
                  {item.label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
