import type { Champion, ChampionStats, ItemStats, SetStats } from "@/lib/data/schema";
import { isLowSample } from "@/lib/game/stat-line";

export type Build = ChampionStats["builds"][number];

/** Removes one occurrence of each of `items` from `build`; null if `build` doesn't contain them all. */
export function remainder(build: string[], items: string[]): string[] | null {
  const rest = [...build];
  for (const item of items) {
    const index = rest.indexOf(item);
    if (index === -1) return null;
    rest.splice(index, 1);
  }
  return rest;
}

/** Low samples go last, so a few lucky games can't top a list. */
const bestFirst = (a: Build, b: Build) => Number(isLowSample(a)) - Number(isLowSample(b)) || a.score - b.score;

/** The builds that include an item, on any champion; sets frozen before these were recorded have only pairs. */
export const buildsWith = ({ apiName, builds, pairs = [] }: ItemStats): Build[] =>
  builds ?? pairs.map(({ item, ...line }) => ({ ...line, items: [apiName, item] }));

/**
 * The builds that add exactly one item to `chosen` (duplicates allowed), best first by score, low samples last.
 * With nothing chosen this is the best single items.
 */
export function nextItems(builds: Build[], chosen: string[]): { item: string; build: Build }[] {
  return builds
    .flatMap((build) => {
      if (build.items.length !== chosen.length + 1) return [];
      const rest = remainder(build.items, chosen);
      return rest?.length === 1 ? [{ item: rest[0]!, build }] : [];
    })
    .sort((a, b) => bestFirst(a.build, b.build));
}

/**
 * The best full build that contains `chosen` (up to `size` items), or null when no build with enough
 * games to trust has them. Builds are ranked by sample-adjusted average placement.
 */
export function bestBuild(builds: Build[], chosen: string[], size: number): Build | null {
  return (
    builds
      .filter((build) => build.items.length === size && !isLowSample(build) && remainder(build.items, chosen) !== null)
      .sort(bestFirst)[0] ?? null
  );
}

/** The champions that place best holding `item`, from each champion's best-items list, best first. */
export function bestHolders(
  item: string,
  bestItems: SetStats["bestItems"],
  championsByApi: Map<string, Champion>,
  limit: number,
) {
  return Object.entries(bestItems)
    .flatMap(([unit, lines]) => {
      const line = lines.find((entry) => entry.item === item);
      const champion = championsByApi.get(unit);
      return line && champion ? [{ champion, line }] : [];
    })
    .sort((a, b) => a.line.score - b.line.score)
    .slice(0, limit);
}
