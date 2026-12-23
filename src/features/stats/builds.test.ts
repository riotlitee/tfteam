import type { Champion, ItemStats, SetStats } from "@/lib/data/schema";
import { describe, expect, it } from "vitest";
import { bestBuild, bestHolders, buildsWith, nextItems, remainder, type Build } from "./builds";

const build = (items: string[], delta: number, games = 100): Build => ({
  items,
  delta,
  games,
  avg: 4 + delta,
  score: 4 + delta,
  top4: 0.5,
  win: 0.1,
  play: 0.1,
});

describe("builds", () => {
  it("matches chosen items as a multiset", () => {
    expect(remainder(["A", "A", "B"], ["A"])).toEqual(["A", "B"]);
    expect(remainder(["A", "B"], ["A", "A"])).toBeNull();
  });

  it("ranks the next item given what's already chosen", () => {
    const builds = [
      build(["A"], -0.1),
      build(["B"], 0.2),
      build(["A", "B"], -0.3),
      build(["A", "A"], -0.5),
      build(["B", "C"], -0.9),
      build(["A", "B", "C"], -0.4),
    ];
    expect(nextItems(builds, []).map(({ item }) => item)).toEqual(["A", "B"]);
    expect(nextItems(builds, ["A"]).map(({ item }) => item)).toEqual(["A", "B"]);
    expect(nextItems(builds, ["B", "A"]).map(({ item }) => item)).toEqual(["C"]);
  });
});

describe("low samples", () => {
  const builds = [build(["A"], -2, 12), build(["B"], 0.1), build(["C"], -0.1)];

  it("rank after everything with enough games", () => {
    expect(nextItems(builds, []).map(({ item }) => item)).toEqual(["C", "B", "A"]);
  });

  it("are never the best build", () => {
    expect(bestBuild(builds, [], 1)?.items).toEqual(["C"]);
    expect(bestBuild(builds, ["A"], 1)).toBeNull();
  });
});

describe("buildsWith", () => {
  it("reads the pairs of sets frozen before item builds were recorded", () => {
    const { items, ...line } = build(["B"], -0.2);
    const frozen: ItemStats = { apiName: "A", holders: [], pairs: [{ item: items[0]!, ...line }], comps: [] };
    expect(buildsWith(frozen)).toEqual([{ items: ["A", "B"], ...line }]);
    expect(nextItems(buildsWith(frozen), ["A"]).map(({ item }) => item)).toEqual(["B"]);
  });
});

describe("bestBuild", () => {
  it("picks the best full build that keeps the chosen items", () => {
    const builds = [build(["A", "B", "C"], -0.2), build(["A", "B", "D"], -0.6), build(["B", "C", "E"], -0.9)];
    expect(bestBuild(builds, ["A"], 3)?.items).toEqual(["A", "B", "D"]);
    expect(bestBuild(builds, [], 3)?.items).toEqual(["B", "C", "E"]);
    expect(bestBuild(builds, ["Z"], 3)).toBeNull();
  });
});

describe("bestHolders", () => {
  const champion = (apiName: string) => [apiName, { apiName } as Champion] as const;
  const line = (item: string, score: number) => ({ item, score }) as SetStats["bestItems"][string][number];
  const bestItems = {
    Ahri: [line("BlueBuff", 4.2)],
    Ashe: [line("BlueBuff", 3.9), line("Rageblade", 3.5)],
    Gone: [line("BlueBuff", 3.0)],
  };

  it("ranks the known champions holding an item, best first", () => {
    const holders = bestHolders("BlueBuff", bestItems, new Map([champion("Ahri"), champion("Ashe")]), 5);
    expect(holders.map((holder) => holder.champion.apiName)).toEqual(["Ashe", "Ahri"]);
    expect(bestHolders("BlueBuff", bestItems, new Map([champion("Ahri"), champion("Ashe")]), 1)).toHaveLength(1);
  });
});
