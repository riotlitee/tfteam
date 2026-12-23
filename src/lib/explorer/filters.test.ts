import { describe, expect, it } from "vitest";
import type { ExplorerFilter } from "./engine";
import { addFilter } from "./filters";

const ahri: ExplorerFilter = { type: "unit", unit: "Ahri", minStar: 2, items: ["BB"] };
const blossom: ExplorerFilter = { type: "trait", trait: "Blossom", minUnits: 3 };
const emblem: ExplorerFilter = { type: "item", item: "Emblem" };
const filters = [ahri, blossom, emblem];

describe("addFilter", () => {
  it("adds new entries at the end", () => {
    const sett: ExplorerFilter = { type: "unit", unit: "Sett" };
    expect(addFilter(filters, sett)).toEqual([...filters, sett]);
  });

  it("moves a filtered trait to the new breakpoint", () => {
    expect(addFilter(filters, { ...blossom, minUnits: 5 })).toEqual([ahri, { ...blossom, minUnits: 5 }, emblem]);
  });

  it("keeps a champion or item that's already filtered as it is", () => {
    expect(addFilter(filters, { type: "unit", unit: "Ahri" })).toEqual(filters);
    expect(addFilter(filters, emblem)).toEqual(filters);
  });
});
