import { describe, expect, it } from "vitest";
import type { AutoComp, ChampionStats } from "../../src/lib/data/schema.ts";
import { MIN_LISTED_GAMES } from "../../src/lib/game/stat-line.ts";
import type { ResolvedBoard } from "./boards.ts";
import { ChampionAccumulator } from "./champion-stats.ts";
import { DatabaseAccumulator } from "./database-stats.ts";

const board = (placement: number, items: string[], traits: string[]): ResolvedBoard => ({
  placement,
  level: 8,
  units: [
    { apiName: "Ahri", star: 2, items },
    { apiName: "Sett", star: 1, items: [] },
  ],
  traits: traits.map((apiName) => ({ apiName, minUnits: 2, style: 1, count: 2 })),
});

describe("DatabaseAccumulator", () => {
  const database = new DatabaseAccumulator();
  const accumulator = new ChampionAccumulator();
  const games = 50;
  const repeat = (count: number, row: ResolvedBoard) => {
    for (let i = 0; i < count; i++) {
      database.add(row);
      accumulator.add(row);
    }
  };
  repeat(games, board(2, ["Blue", "Gauntlet"], ["Blossom", "Arcanist"]));
  repeat(games, board(6, ["Gauntlet"], []));
  repeat(MIN_LISTED_GAMES - 1, board(4, ["Rageblade", "Rageblade"], ["Blossom"]));
  repeat(MIN_LISTED_GAMES, board(4, ["Deathcap", "Deathcap"], []));

  const champions = [
    { apiName: "Ahri", builds: [{ items: ["Gauntlet"], games: 100, avg: 4, score: 4, delta: -0.5 }] },
  ] as unknown as ChampionStats[];
  const comps = [
    { id: "c1", units: [{ apiName: "Ahri", items: ["Blue"] }], traits: [{ trait: "Blossom" }] },
  ] as unknown as AutoComp[];
  const { items, traits } = database.results(champions, accumulator.itemBuilds(), comps);
  const gauntlet = items.find((item) => item.apiName === "Gauntlet")!;

  it("compares builds and traits with an item against the item's own average", () => {
    // Gauntlet averages 4th; with Blue Buff, on boards with both traits, it averaged 2nd.
    expect(gauntlet.builds).toMatchObject([{ items: ["Blue", "Gauntlet"], games, avg: 2, delta: -2, play: 0.5 }]);
    expect(gauntlet.traits).toMatchObject([
      { trait: "Blossom", minUnits: 2, games, avg: 2, delta: -2, play: 0.5 },
      { trait: "Arcanist", minUnits: 2, games, avg: 2, delta: -2, play: 0.5 },
    ]);
  });

  it("lists two copies of an item once, and nothing with too few games", () => {
    const builds = (apiName: string) => items.find((item) => item.apiName === apiName)?.builds;
    expect(builds("Deathcap")).toMatchObject([{ items: ["Deathcap", "Deathcap"], games: MIN_LISTED_GAMES }]);
    expect(builds("Rageblade")).toEqual([]);
  });

  it("lists other traits active alongside a trait", () => {
    const traitsWith = (apiName: string) =>
      traits.find((trait) => trait.apiName === apiName)?.traits?.map(({ trait }) => trait);
    expect(traitsWith("Blossom")).toEqual(["Arcanist"]);
    expect(traitsWith("Arcanist")).toEqual(["Blossom"]);
  });

  it("takes holders from the champions' single-item builds", () => {
    expect(gauntlet.holders).toMatchObject([{ unit: "Ahri", delta: -0.5 }]);
  });

  it("lists units on boards with the trait active, and comps by item and trait", () => {
    const blossom = traits.find((trait) => trait.apiName === "Blossom")!;
    expect(blossom.units.map((unit) => [unit.unit, unit.delta])).toEqual([
      ["Ahri", 0],
      ["Sett", 0],
    ]);
    expect(blossom.comps).toEqual(["c1"]);
    expect(items.find((item) => item.apiName === "Blue")?.comps).toEqual(["c1"]);
  });
});
