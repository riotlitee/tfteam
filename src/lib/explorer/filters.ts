import type { ExplorerFilter } from "./engine";

const sameEntry = (a: ExplorerFilter, b: ExplorerFilter) =>
  (a.type === "unit" && b.type === "unit" && a.unit === b.unit) ||
  (a.type === "item" && b.type === "item" && a.item === b.item) ||
  (a.type === "trait" && b.type === "trait" && a.trait === b.trait);

/**
 * Adds a champion, trait or item to the filters. One that's already there isn't added twice, which would match the same
 * boards: a trait moves to the new breakpoint, and a champion keeps its star level and items.
 */
export function addFilter(filters: ExplorerFilter[], filter: ExplorerFilter): ExplorerFilter[] {
  const at = filters.findIndex((current) => sameEntry(current, filter));
  if (at === -1) return [...filters, filter];
  return filter.type === "trait" ? filters.map((current, i) => (i === at ? filter : current)) : filters;
}
