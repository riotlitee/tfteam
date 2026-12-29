import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { afterEach, describe, expect, it } from "vitest";
import { decodeExplorer } from "../../src/lib/explorer/format.ts";
import type { ResolvedBoard } from "./boards.ts";
import { writeExplorerFiles } from "./explorer-files.ts";
import { ExplorerCollector } from "./explorer.ts";

const board = (placement: number, units: string[]): ResolvedBoard => ({
  placement,
  level: 8,
  units: units.map((apiName) => ({ apiName, star: 2, items: ["JG"] })),
  traits: [{ apiName: "Blossom", minUnits: 3, style: 1, count: 3 }],
});

describe("writeExplorerFiles", () => {
  let dir: string | undefined;
  afterEach(async () => {
    if (dir) await rm(dir, { recursive: true, force: true });
  });
  const work = (collector: ExplorerCollector) => ({
    ...collector.results(),
    ranks: 2,
    defaultRank: 1,
    population: collector.population,
  });

  it("writes every entry's file for each rank, shared out between threads", async () => {
    dir = await mkdtemp(join(tmpdir(), "tft-explorer-"));
    const collector = new ExplorerCollector(new Set(["JG"]));
    collector.add("master_plus", board(1, ["Ahri", "Sett"]));
    collector.add("diamond", board(4, ["Ahri"]));
    const figures = await writeExplorerFiles({ dir, ...work(collector) }, 2);

    const files = (await readdir(dir, { recursive: true })).filter((path) => path.endsWith(".bin.gz")).sort();
    expect(files).toEqual([
      "explorer/champions/Ahri/diamond.bin.gz",
      "explorer/champions/Ahri/master.bin.gz",
      "explorer/champions/Sett/diamond.bin.gz",
      "explorer/champions/Sett/master.bin.gz",
      "explorer/items/JG/diamond.bin.gz",
      "explorer/items/JG/master.bin.gz",
      "explorer/traits/Blossom/diamond.bin.gz",
      "explorer/traits/Blossom/master.bin.gz",
    ]);
    expect([figures.champion.files, figures.trait.files, figures.item.files]).toEqual([4, 2, 2]);
    const ahri = decodeExplorer(
      Uint8Array.from(gunzipSync(await readFile(join(dir, "explorer/champions/Ahri/diamond.bin.gz")))).buffer,
    );
    expect([...ahri.placement]).toEqual([4]);
    expect(ahri).toMatchObject({ defaultRank: 1, population: [1, 1, 0, 0, 0], units: ["Ahri"], items: ["JG"] });
  });

  it("fails when a file can't be written, rather than leave it out", async () => {
    const collector = new ExplorerCollector();
    collector.add("master_plus", board(1, ["Ahri"]));
    await expect(writeExplorerFiles({ dir: "/dev/null", ...work(collector) }, 2)).rejects.toThrow();
  });
});
