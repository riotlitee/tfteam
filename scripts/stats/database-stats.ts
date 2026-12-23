import type { AutoComp, ChampionStats, ItemStats, StatLine, TraitStats } from "../../src/lib/data/schema.ts";
import { bumpAt as bump, MIN_LISTED_GAMES, round, statLine } from "../../src/lib/game/stat-line.ts";
import { parseTraitKey, traitKey } from "../../src/lib/game/traits.ts";
import type { Counter } from "../store/types.ts";
import type { ResolvedBoard } from "./boards.ts";

const byScore = (a: StatLine, b: StatLine) => a.score - b.score;

/** A counter's line as part of `whole`'s games, and its difference from `whole`'s average placement. */
function partOf(whole: Counter, counter: Counter) {
  const line = statLine(counter, whole[0]);
  return { ...line, delta: round(line.avg - statLine(whole, whole[0]).avg, 2) };
}

/** Accumulates the item and trait detail pages from boards in the selected sample. */
export class DatabaseAccumulator {
  /** Per board building the item, and per board with it and a trait breakpoint active (`item|trait:minUnits`). */
  private readonly items = new Map<string, Counter>();
  private readonly itemTraits = new Map<string, Counter>();
  /** Per board with the trait active (any breakpoint), and with it and a unit or another trait's breakpoint. */
  private readonly traits = new Map<string, Counter>();
  private readonly traitUnits = new Map<string, Counter>();
  private readonly traitPairs = new Map<string, Counter>();

  add(board: ResolvedBoard) {
    const { placement } = board;
    const units = new Set(board.units.map(({ apiName }) => apiName));
    const breakpoints = board.traits.map(({ apiName, minUnits }) => ({ apiName, key: traitKey(apiName, minUnits) }));
    for (const item of new Set(board.units.flatMap(({ items }) => items))) {
      bump(this.items, item, placement);
      for (const { key } of breakpoints) bump(this.itemTraits, `${item}|${key}`, placement);
    }
    for (const trait of new Set(board.traits.map(({ apiName }) => apiName))) {
      bump(this.traits, trait, placement);
      for (const unit of units) bump(this.traitUnits, `${trait}|${unit}`, placement);
      for (const other of breakpoints) {
        if (other.apiName !== trait) bump(this.traitPairs, `${trait}|${other.key}`, placement);
      }
    }
  }

  /** `itemBuilds`: every item subset's counter over all champions (see `ChampionAccumulator.itemBuilds`). */
  results(
    champions: ChampionStats[],
    itemBuilds: Map<string, Counter>,
    comps: AutoComp[],
  ): { items: ItemStats[]; traits: TraitStats[] } {
    const items = new Map(
      [...this.items.keys()].map((apiName) => [
        apiName,
        { apiName, holders: [], builds: [], traits: [], comps: [] } as ItemStats &
          Required<Pick<ItemStats, "builds" | "traits">>,
      ]),
    );
    for (const [key, counter] of itemBuilds) {
      const build = key.split(",");
      if (build.length === 1 || counter[0] < MIN_LISTED_GAMES) continue;
      for (const item of new Set(build)) {
        items.get(item)?.builds.push({ items: build, ...partOf(itemBuilds.get(item)!, counter) });
      }
    }
    for (const [key, counter] of this.itemTraits) {
      if (counter[0] < MIN_LISTED_GAMES) continue;
      const [item = "", breakpoint = ""] = key.split("|");
      const { apiName: trait, minUnits } = parseTraitKey(breakpoint);
      items.get(item)!.traits.push({ trait, minUnits, ...partOf(this.items.get(item)!, counter) });
    }
    // A holder's line is the champion's single-item build, so its delta is against the champion's own average.
    for (const champion of champions) {
      for (const build of champion.builds) {
        if (build.items.length === 1) items.get(build.items[0]!)?.holders.push({ unit: champion.apiName, ...build });
      }
    }

    const traits = new Map(
      [...this.traits.keys()].map((apiName) => [
        apiName,
        { apiName, units: [], traits: [], comps: [] } as TraitStats & Required<Pick<TraitStats, "traits">>,
      ]),
    );
    for (const [key, counter] of this.traitUnits) {
      if (counter[0] < MIN_LISTED_GAMES) continue;
      const [trait = "", unit = ""] = key.split("|");
      traits.get(trait)!.units.push({ unit, ...partOf(this.traits.get(trait)!, counter) });
    }
    for (const [key, counter] of this.traitPairs) {
      if (counter[0] < MIN_LISTED_GAMES) continue;
      const [trait = "", breakpoint = ""] = key.split("|");
      const { apiName: other, minUnits } = parseTraitKey(breakpoint);
      traits.get(trait)!.traits.push({ trait: other, minUnits, ...partOf(this.traits.get(trait)!, counter) });
    }

    for (const comp of comps) {
      for (const item of new Set(comp.units.flatMap((unit) => unit.items))) items.get(item)?.comps.push(comp.id);
      for (const { trait } of comp.traits) traits.get(trait)?.comps.push(comp.id);
    }
    for (const stats of items.values()) {
      stats.holders.sort(byScore);
      stats.builds.sort(byScore);
      stats.traits.sort(byScore);
    }
    for (const stats of traits.values()) {
      stats.units.sort(byScore);
      stats.traits.sort(byScore);
    }
    return { items: [...items.values()], traits: [...traits.values()] };
  }
}
