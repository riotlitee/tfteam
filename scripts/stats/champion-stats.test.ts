import { describe, expect, it } from "vitest";
import type { SetData } from "../../src/lib/data/schema.ts";
import type { BoardRow } from "../store/types.ts";
import { BoardResolver } from "./boards.ts";
import { isLowSample, MIN_LISTED_GAMES } from "../../src/lib/game/stat-line.ts";
import { ChampionAccumulator, itemSubsets } from "./champion-stats.ts";

const data = {
  number: 18,
  champions: [{ apiName: "Ahri" }, { apiName: "Sett" }, { apiName: "Lux" }, { apiName: "Volibear" }],
  traits: [
    {
      apiName: "Blossom",
      breakpoints: [
        { minUnits: 3, style: 1 },
        { minUnits: 5, style: 3 },
      ],
    },
  ],
  items: [
    { apiName: "JG", kind: "completed" },
    { apiName: "BB", kind: "completed" },
    { apiName: "Rod", kind: "component" },
  ],
  itemAliases: { DA_JG: "JG" },
  championAliases: { Lux_Coven: "Lux" },
} as unknown as SetData;

const board = (placement: number, units: BoardRow[5], traits: BoardRow[6] = []): BoardRow => [
  "NA1_1",
  0,
  "diamond",
  placement,
  8,
  units,
  traits,
  {},
];

describe("itemSubsets", () => {
  it("lists every distinct sub-multiset", () => {
    expect(itemSubsets(["A", "A", "B"]).map((subset) => subset.join("+"))).toEqual(["A", "A+A", "B", "A+B", "A+A+B"]);
  });
});

describe("ChampionAccumulator", () => {
  // Ahri with JG+BB places well; Ahri with BB only places poorly. Sett is always alongside.
  const accumulator = new ChampionAccumulator();
  const resolver = new BoardResolver(data);
  const repeat = (count: number, row: BoardRow) => {
    for (let i = 0; i < count; i++) accumulator.add(resolver.board(row));
  };
  repeat(
    30,
    board(
      2,
      [
        ["Ahri", 2, ["DA_JG", "BB", "Rod"]],
        ["Sett", 1, []],
      ],
      [["Blossom", 2, 5]],
    ),
  );
  repeat(
    50,
    board(7, [
      ["Ahri", 1, ["BB"]],
      ["Sett", 1, []],
      ["Lux_Coven", 1, []],
    ]),
  );
  // Too few games to list Volibear, and just enough for Gauntlet.
  repeat(MIN_LISTED_GAMES - 1, board(4, [["Volibear", 1, ["BB"]]]));
  repeat(MIN_LISTED_GAMES, board(4, [["Sett", 1, ["JG"]]]));
  const results = new Map(accumulator.results().map((stats) => [stats.apiName, stats]));
  const ahri = results.get("Ahri")!;

  it("computes overall and per-star lines", () => {
    expect(ahri.overall.games).toBe(80);
    expect(ahri.stars["2"]?.games).toBe(30);
    expect(ahri.stars["1"]?.games).toBe(50);
  });

  it("counts item subsets per instance, resolving aliases and skipping components", () => {
    const builds = new Map(ahri.builds.map((build) => [build.items.join("+"), build]));
    expect(builds.get("BB")?.games).toBe(80);
    expect(builds.get("BB+JG")?.games).toBe(30);
    expect([...builds.keys()].some((key) => key.includes("Rod"))).toBe(false);
    expect(builds.get("BB+JG")!.delta).toBeLessThan(0);
  });

  it("finds partners (forms resolved to their base) and trait breakpoints with deltas", () => {
    expect(ahri.partners.map((partner) => [partner.unit, partner.games])).toEqual([
      ["Sett", 80],
      ["Lux", 50],
    ]);
    expect(ahri.partners[1]!.delta).toBeGreaterThan(0);
    expect(ahri.traits).toMatchObject([{ trait: "Blossom", minUnits: 5, games: 30 }]);
  });

  it("lists low samples, but not combinations with next to no games", () => {
    const [gauntlet] = results.get("Sett")!.builds;
    expect(gauntlet).toMatchObject({ items: ["JG"], games: MIN_LISTED_GAMES });
    expect(isLowSample(gauntlet!)).toBe(true);
    expect(results.get("Volibear")!.builds).toEqual([]);
  });

  it("adds up item builds over every champion", () => {
    const builds = accumulator.itemBuilds();
    expect(builds.get("BB")?.[0]).toBe(80 + MIN_LISTED_GAMES - 1);
    expect(builds.get("JG")?.[0]).toBe(30 + MIN_LISTED_GAMES);
    expect(builds.get("BB,JG")?.[0]).toBe(30);
  });
});
