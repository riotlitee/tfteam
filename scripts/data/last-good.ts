import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { PATCHES } from "../../src/lib/data/constants.ts";
import { manifestSchema } from "../../src/lib/data/schema.ts";
import type { BlobStore } from "../store/blob.ts";

/** One object, so a save that doesn't finish leaves the copy before it whole. */
const KEY = "game-data/last-good.json.gz";
const MANIFEST = "manifest.json";

interface SavedGameData {
  savedAt: string;
  /** File contents by path under the data folder. */
  files: Record<string, string>;
}

/** Keeps a copy of the game data in `dir` (as `npm run data` writes it), for when a later version fails its tests. */
export async function saveGameData(store: BlobStore, dir: string, now = new Date()): Promise<number> {
  const files: Record<string, string> = { [MANIFEST]: await readFile(join(dir, MANIFEST), "utf8") };
  for (const patch of PATCHES) {
    for (const name of await readdir(join(dir, patch))) {
      files[`${patch}/${name}`] = await readFile(join(dir, patch, name), "utf8");
    }
  }
  await store.put(KEY, gzipSync(JSON.stringify({ savedAt: now.toISOString(), files } satisfies SavedGameData)));
  return Object.keys(files).length;
}

/** Replaces the game data in `dir` with the last copy saved; returns when it was saved, or null if none was. */
export async function restoreGameData(store: BlobStore, dir: string): Promise<string | null> {
  const saved = await store.get(KEY);
  if (!saved) return null;
  const { savedAt, files } = JSON.parse(gunzipSync(saved).toString("utf8")) as SavedGameData;
  manifestSchema.parse(JSON.parse(files[MANIFEST] ?? "null"));
  for (const patch of PATCHES) {
    await rm(join(dir, patch), { recursive: true, force: true });
    await mkdir(join(dir, patch), { recursive: true });
  }
  for (const [path, contents] of Object.entries(files)) await writeFile(join(dir, path), contents);
  return savedAt;
}
