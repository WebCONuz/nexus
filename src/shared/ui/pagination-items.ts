export type PageItem = number | "gap-start" | "gap-end";

/** First, last, and the neighbours of the current page: 1 … 4 5 6 … 992. */
export function getPageItems(page: number, pageCount: number): PageItem[] {
  const visible = [1, page - 1, page, page + 1, pageCount].filter(
    (candidate, index, all) =>
      candidate >= 1 && candidate <= pageCount && all.indexOf(candidate) === index,
  );
  const items: PageItem[] = [];
  for (const current of visible) {
    const previous = items.at(-1);
    if (typeof previous === "number" && current - previous > 1) {
      items.push(previous === 1 ? "gap-start" : "gap-end");
    }
    items.push(current);
  }
  return items;
}
