import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { FileBlobStore } from "../store/blob.ts";
import { restoreGameData, saveGameData } from "./last-good.ts";

describe("last good game data", () => {
  let root: string;
  let dir: string;
  let store: FileBlobStore;
  const manifest = (version: string) =>
    JSON.stringify({
      generatedAt: "2026-12-28T00:00:00Z",
      patches: Object.fromEntries(["latest", "pbe"].map((patch) => [patch, { version, label: "19.2", sets: [19] }])),
    });
  const write = async (version: string, sets: string[]) => {
    for (const patch of ["latest", "pbe"]) {
      await mkdir(join(dir, patch), { recursive: true });
      for (const set of sets) await writeFile(join(dir, patch, `${set}.json`), `"${patch} ${set} ${version}"`);
    }
    await writeFile(join(dir, "manifest.json"), manifest(version));
  };

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), "tft-data-"));
    dir = join(root, "data");
    store = new FileBlobStore(join(root, "store"));
  });
  afterEach(() => rm(root, { recursive: true, force: true }));

  it("puts back exactly what was saved, leaving the stats alone", async () => {
    await write("16.23", ["set18", "set19"]);
    await saveGameData(store, dir, new Date("2026-12-28T01:00:00Z"));
    await write("16.24", ["set19", "set20"]);
    await mkdir(join(dir, "stats"));
    await writeFile(join(dir, "stats", "set19.json"), "stats");

    expect(await restoreGameData(store, dir)).toBe("2026-12-28T01:00:00.000Z");
    expect((await readdir(join(dir, "latest"))).sort()).toEqual(["set18.json", "set19.json"]);
    expect(await readFile(join(dir, "pbe", "set19.json"), "utf8")).toBe('"pbe set19 16.23"');
    expect(await readFile(join(dir, "manifest.json"), "utf8")).toBe(manifest("16.23"));
    expect(await readFile(join(dir, "stats", "set19.json"), "utf8")).toBe("stats");
  });

  it("restores where the download left nothing", async () => {
    await write("16.23", ["set19"]);
    await saveGameData(store, dir);
    await rm(dir, { recursive: true });
    expect(await restoreGameData(store, dir)).not.toBeNull();
    expect(await readdir(join(dir, "latest"))).toEqual(["set19.json"]);
  });

  it("changes nothing when none was saved", async () => {
    await write("16.24", ["set19"]);
    expect(await restoreGameData(store, dir)).toBeNull();
    expect(await readdir(join(dir, "latest"))).toEqual(["set19.json"]);
  });
});
