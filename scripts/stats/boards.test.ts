import { describe, expect, it } from "vitest";
import type { SetData } from "../../src/lib/data/schema.ts";
import type { BoardRow } from "../store/types.ts";
import { BoardResolver, uniqueBoards } from "./boards.ts";

const row = (matchId: string, placement: number): BoardRow => [matchId, 0, "diamond", placement, 8, [], [], {}];

describe("uniqueBoards", () => {
  it("counts a match stored twice once, in the first chunk that holds it, on every pass", () => {
    const unique = uniqueBoards();
    const a = { key: "a" };
    const b = { key: "b" };
    const chunkA = [row("NA1_1", 1), row("NA1_1", 2), row("NA1_2", 1)];
    const chunkB = [row("NA1_2", 1), row("NA1_3", 1), row("NA1_3", 1)];
    expect(unique(a, chunkA)).toHaveLength(3);
    expect(unique(b, chunkB)).toEqual([row("NA1_3", 1)]);
    // A later pass over one chunk keeps the same boards.
    expect(unique(b, chunkB)).toEqual([row("NA1_3", 1)]);
    expect(unique(a, chunkA)).toHaveLength(3);
    expect(unique.dropped()).toBe(2);
  });
});

describe("BoardResolver", () => {
  const breakpoints = [
    { minUnits: 3, maxUnits: 4, style: 1 },
    { minUnits: 5, maxUnits: 25000, style: 3 },
  ];
  const resolve = (set: number, traits: [string, number, number][]) =>
    new BoardResolver({
      number: set,
      champions: [],
      traits: [{ apiName: "Duel", breakpoints }],
      items: [],
    } as unknown as SetData).board(["NA1_1", 0, "diamond", 1, 8, [], traits, {}]).traits;

  it("finds a breakpoint by unit count from Set 19 on, so an upgraded tier the breakpoints leave out still counts", () => {
    expect(resolve(19, [["Duel", 3, 3]])).toEqual([{ apiName: "Duel", minUnits: 3, style: 1, count: 3 }]);
    expect(resolve(19, [["Duel", 2, 6]])).toEqual([{ apiName: "Duel", minUnits: 5, style: 3, count: 6 }]);
  });

  it("finds it by Riot's tier in earlier sets, whatever the unit count", () => {
    expect(resolve(18, [["Duel", 2, 4]])).toEqual([{ apiName: "Duel", minUnits: 5, style: 3, count: 4 }]);
  });
});
